create table holypay.demo_gifts(
 slug text primary key default 'demo-pepe-'||left(replace(gen_random_uuid()::text,'-',''),10),
 owner_id bigint not null, issued_by bigint not null, issued_to bigint not null, issued_at timestamptz default now(), locked uuid);
create index on holypay.demo_gifts(owner_id);
create table holypay.demo_deals(
 id uuid primary key default gen_random_uuid(), creator bigint not null, peer bigint, offered text not null, wanted text, phase text default 'open', updated_at timestamptz default now(), valid_to timestamptz default now()+interval '24 hours');
revoke all on holypay.demo_gifts,holypay.demo_deals from public,anon,authenticated;
grant select,insert,update on holypay.demo_gifts,holypay.demo_deals to service_role;
alter table holypay.demo_gifts enable row level security;
alter table holypay.demo_deals enable row level security;
CREATE OR REPLACE FUNCTION public.holypay_api(uid bigint, display_name text, handle text, is_admin boolean, op text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
 testdeal holypay.demo_deals%rowtype; moved integer;
 me holypay.members%rowtype;
 d holypay.deals%rowtype;
 gone holypay.deals%rowtype;
 ident uuid; gift text; audit text; ticket_recipient bigint; target bigint;
 outbox jsonb:='[]'; result jsonb:='{}'; simple jsonb;
 paused_now boolean;
begin
 if uid is null or uid<1 then raise exception 'identity'; end if;
 insert into holypay.members as m(id,display_name,handle,attempts)
 values(uid, left(coalesce(display_name,'Пользователь'),80),left(handle,32),1)
 on conflict(id) do update set display_name=excluded.display_name, handle=excluded.handle,
 attempts=case when m.window_start<now()-interval '1 minute' then 1 else m.attempts+1 end,
 window_start=case when m.window_start<now()-interval '1 minute' then now() else m.window_start end
 returning * into me;
 if me.attempts>80 then return '{"error":"rate"}'; end if;
 if me.blocked and not is_admin and op not in ('help','report','cancel','verify','context','applycheck') then return '{"error":"blocked"}'; end if;
 select paused into paused_now from holypay.config;
 if paused_now and op in ('create','join','agree','demo_create','demo_join','demo_agree') then return '{"error":"paused"}';end if;
 -- Expiry only voids offers that have not been agreed, never settled swaps.
 for gone in
   select * from holypay.deals where valid_to<=now() and phase in ('open','proposed')
   order by valid_to limit 100 for update skip locked
 loop
   update holypay.deals set phase='expired',updated_at=now() where id=gone.id;
   delete from holypay.locks where deal_id=gone.id;
   insert into holypay.events(deal_id,action) values(gone.id,'expired');
   insert into holypay.inbox(recipient,deal_id,action) select a,gone.id,'expired' from unnest(array[gone.creator,gone.peer]) a where a is not null;
 end loop;
 with expired as (
 update holypay.demo_deals set phase='expired',updated_at=now()
 where phase in ('open','proposed') and valid_to<=now() returning id
 ) update holypay.demo_gifts set locked=null where locked in (select id from expired);
 if op='demo_issue' then
   if is_admin is not true then return '{"error":"forbidden"}';end if;
   target:=(payload->>'member')::bigint;
   if target is null or target not between 1 and 4503599627370495 then return '{"error":"invalid"}';end if;
   insert into holypay.demo_gifts(owner_id,issued_by,issued_to) values(target,uid,target);
 elsif op='demo_create' then
   gift:=payload->>'gift';
   ident:=gen_random_uuid();
   update holypay.demo_gifts set locked=ident where owner_id=uid and slug=gift and locked is null;
   if not found then return '{"error":"ownership"}';end if;
   insert into holypay.demo_deals(id,creator,offered) values(ident,uid,gift);
   result:=jsonb_build_object('focus',ident);
 elsif op in ('demo_join','demo_agree','demo_cancel') or (op='preview' and exists(select from holypay.demo_deals where id=(payload->>'id')::uuid)) then
   ident:=(payload->>'id')::uuid;
   select * into testdeal from holypay.demo_deals where id=ident for update;
   if not found then return '{"error":"not_found"}';end if;
   if op='preview' and (uid=testdeal.creator or uid=testdeal.peer) then return jsonb_build_object('focus',ident);end if;
   if op in ('preview','demo_join') and uid<>testdeal.creator and testdeal.phase='open' then
     if exists(select from holypay.members where id=testdeal.creator and blocked) then return '{"error":"closed"}';end if;
     if op='preview' then return jsonb_build_object('preview',jsonb_build_object('id',ident,'offered',testdeal.offered,'until',testdeal.valid_to));end if;
     gift:=payload->>'gift';
     update holypay.demo_gifts set locked=ident where owner_id=uid and slug=gift and locked is null;
     if not found then return '{"error":"ownership"}';end if;
     update holypay.demo_deals set peer=uid,wanted=gift,phase='proposed',updated_at=now() where id=ident;
   elsif op='demo_cancel' and (uid=testdeal.creator or uid=testdeal.peer) and testdeal.phase in ('open','proposed') then
     update holypay.demo_gifts set locked=null where locked=ident;
     update holypay.demo_deals set phase='cancelled',updated_at=now() where id=ident;
   elsif op='demo_agree' and uid=testdeal.creator and testdeal.phase='proposed' then
     if exists(select from holypay.members where id=testdeal.peer and blocked) then return '{"error":"blocked"}';end if;
     update holypay.demo_gifts set owner_id=case when owner_id=uid then testdeal.peer else uid end,locked=null
       where locked=ident and ((slug=testdeal.offered and owner_id=uid) or (slug=testdeal.wanted and owner_id=testdeal.peer));
     get diagnostics moved=row_count;
     if moved<>2 then raise exception 'demo ownership';end if;
     update holypay.demo_deals set phase='demo_done',updated_at=now() where id=ident;
   else return '{"error":"closed"}';end if;
   result:=jsonb_build_object('focus',ident);
 elsif op='sync' then
   if jsonb_typeof(payload->'gifts') is distinct from 'array' or jsonb_array_length(payload->'gifts')>2000 then raise exception 'inventory';end if;
   if me.synced_at is not null and me.synced_at >= to_timestamp((payload->>'started')::double precision/1000) then return '{"error":"retry"}';end if;
   delete from holypay.assets where owner_id=uid;
   insert into holypay.assets(owner_id,slug,title,model)
     select uid,g.slug,left(g.title,100),left(g.model,100)
     from jsonb_to_recordset(payload->'gifts') g(slug text,title text,model text);
   update holypay.members set synced_at=now() where id=uid returning * into me;
   insert into holypay.events(actor,action) values(uid,'sync');
 elsif op='gate' then
   if payload->>'sync'='yes' and me.synced_at>now()-interval '6 seconds' then return '{"error":"wait"}';end if;
   return '{"allowed":true}';
 elsif op='create' then
   gift:=payload->>'gift';
   if not exists(select from holypay.assets where owner_id=uid and slug=gift) then return '{"error":"ownership"}'; end if;
   if (select count(*) from holypay.locks where actor=uid)>=25 then return '{"error":"limit"}';end if;
   insert into holypay.deals(creator,offered) values(uid,gift) returning * into d;
   insert into holypay.locks values(gift,d.id,uid);
   audit:='open'; result:=jsonb_build_object('focus',d.id);
 elsif op in ('preview','context','join','agree','cancel','applycheck','report','moderate') then
   ident:=(payload->>'id')::uuid;
   select * into d from holypay.deals where id=ident for update;
   if not found then return '{"error":"not_found"}';end if;
   if op in ('preview','join') and uid<>d.creator and d.phase='open' then
     if d.valid_to<=now() or exists(select from holypay.members where id=d.creator and blocked) then return '{"error":"closed"}';end if;
     if op='preview' then return jsonb_build_object('preview',jsonb_build_object('id',d.id,'offered',d.offered,'until',d.valid_to));end if;
     gift:=payload->>'gift';
     if gift=d.offered or not exists(select from holypay.assets where owner_id=uid and slug=gift) then return '{"error":"ownership"}';end if;
     if (select count(*) from holypay.locks where actor=uid)>=25 then return '{"error":"limit"}';end if;
     insert into holypay.locks values(gift,d.id,uid);
     update holypay.deals set peer=uid,wanted=gift,phase='proposed',updated_at=now() where id=d.id returning * into d;
     audit:='proposed';
   elsif op='moderate' and is_admin is true then
     if d.phase<>'disputed' then return '{"error":"state"}';end if;
     update holypay.deals set phase='cancelled',updated_at=now() where id=d.id returning * into d;
     audit:='moderated';
   else
     if uid<>d.creator and uid is distinct from d.peer then return '{"error":"not_found"}';end if;
     if op='preview' then return jsonb_build_object('focus',d.id);end if;
     if op='context' then
       if d.phase not in ('proposed','agreed','disputed') then return '{"error":"state"}';end if;
       return jsonb_build_object('deal',to_jsonb(d));
     elsif op='cancel' then
       if d.phase not in ('open','proposed') then return '{"error":"state"}'; end if;
       update holypay.deals set phase='cancelled',updated_at=now() where id=d.id returning * into d;
       audit:='cancelled';
     elsif op='agree' then
       if uid<>d.creator or d.phase<>'proposed' or d.valid_to<=now() or exists(select from holypay.members where id=d.peer and blocked)
         then return '{"error":"state"}'; end if;
       update holypay.deals set phase='agreed',updated_at=now() where id=d.id returning * into d;
       audit:='agreed';
     elsif op='applycheck' then
       if d.phase not in ('agreed','disputed') then return '{"error":"state"}';end if;
       if payload->>'outcome'='swapped' then
         update holypay.deals set phase='verified',updated_at=now() where id=d.id returning * into d;
         delete from holypay.assets where (owner_id=d.creator and slug=d.offered) or (owner_id=d.peer and slug=d.wanted);
         insert into holypay.assets(owner_id,slug,title,model)
          values(d.creator,d.wanted,left(payload#>>'{receivedA,title}',100),left(payload#>>'{receivedA,model}',100)),
                (d.peer,d.offered,left(payload#>>'{receivedB,title}',100),left(payload#>>'{receivedB,model}',100))
          on conflict(owner_id,slug) do update set title=excluded.title,model=excluded.model;
         audit:='verified';
       elsif payload->>'outcome'='unchanged' and payload->>'intent'='withdraw' and d.phase='agreed' then
         update holypay.deals set phase='cancelled',updated_at=now() where id=d.id returning * into d;
         audit:='cancelled';
       elsif payload->>'outcome'='partial' and d.phase='agreed' then
         update holypay.deals set phase='disputed',updated_at=now() where id=d.id returning * into d;
         audit:='disputed';
       else return '{"error":"pending"}';end if;
     elsif op='report' and d.phase in ('agreed','proposed') then
       update holypay.deals set phase='disputed',updated_at=now() where id=d.id returning * into d;
       audit:='disputed';
     else return '{"error":"state"}';end if;
   end if;
   if d.phase in ('cancelled','verified') then delete from holypay.locks where deal_id=d.id;end if;
   result:=jsonb_build_object('focus',d.id);
 elsif op='read' then
   update holypay.inbox set read_at=now() where recipient=uid and read_at is null;
 elsif op='notify' then
   update holypay.members set notify=not notify where id=uid returning * into me;
 elsif op='help' then
   if (select count(*) from holypay.tickets where author=uid and closed_at is null)>=3 then return '{"error":"limit"}';end if;
   insert into holypay.tickets(author,body) values(uid,trim(payload->>'body'));
   audit:='help';
 elsif op in ('pause','block','close_ticket','admin') then
   if is_admin is not true then return '{"error":"forbidden"}';end if;
   if op='pause' then
     update holypay.config set paused=(payload->>'on')::boolean returning paused into paused_now;
     audit:=case when paused_now then 'paused' else 'resumed' end;
   elsif op='block' then
     target:=(payload->>'member')::bigint;
     if target=uid then return '{"error":"forbidden"}';end if;
     update holypay.members set blocked=(payload->>'on')::boolean where id=target;
     if not found then return '{"error":"not_found"}';end if;
     audit:=case when (payload->>'on')::boolean then 'block:' else 'unblock:' end||target;
   elsif op='close_ticket' then
     update holypay.tickets set closed_at=now() where id=(payload->>'id')::uuid and closed_at is null returning author into ticket_recipient;
     if not found then return '{"error":"not_found"}';end if;
     insert into holypay.inbox(recipient,action) values(ticket_recipient,'resolved');
     audit:='resolved:'||(payload->>'id');
   else
     return jsonb_build_object(
       'counts',jsonb_build_object('members',(select count(*) from holypay.members),'active',(select count(*) from holypay.deals where phase in ('open','proposed','agreed')),'verified',(select count(*) from holypay.deals where phase='verified')),
       'paused',paused_now,
       'members',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select m.id,m.handle,m.display_name,m.blocked from holypay.members m order by m.joined_at desc limit 60)x),
       'tickets',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select * from holypay.tickets where closed_at is null order by created_at limit 50)x),
       'deals',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select * from holypay.deals order by (phase='disputed') desc,updated_at desc limit 50)x),
       'events',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select * from holypay.events order by id desc limit 60)x));
   end if;
 elsif op<>'state' then return '{"error":"invalid"}';end if;
 if audit is not null then
   insert into holypay.events(actor,deal_id,action) values(uid,d.id,audit);
   if d.id is not null then
     insert into holypay.inbox(recipient,deal_id,action)
      select i,d.id,audit from unnest(array[d.creator,d.peer]) as i where i is not null;
     select coalesce(jsonb_agg(m.id),'[]') into outbox from holypay.members m
      where m.id in (d.creator,d.peer) and m.id<>uid and m.notify and not m.blocked;
   end if;
 end if;
 return result||jsonb_build_object(
 'me',jsonb_build_object('id',uid,'name',me.display_name,'handle',me.handle,'admin',is_admin,'notify',me.notify,'synced',me.synced_at),
 'paused',paused_now,'event',audit,'outbox',outbox,
 'gifts',(select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'title','Plush Pepe','model','Демо · Только для теста','locked',locked) order by issued_at desc),'[]') from holypay.demo_gifts where owner_id=uid) || (select coalesce(jsonb_agg(to_jsonb(x) order by x.slug),'[]') from
  (select a.slug,a.title,a.model,l.deal_id as locked from holypay.assets a left join holypay.locks l on a.slug=l.slug and l.actor=uid where a.owner_id=uid)x),
 'deals',(select coalesce(jsonb_agg(to_jsonb(z)),'[]') from (select * from holypay.demo_deals where creator=uid or peer=uid order by (phase in ('open','proposed')) desc,updated_at desc limit 100)z) || (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select * from holypay.deals where creator=uid or peer=uid order by (phase in ('open','proposed','agreed','disputed')) desc, updated_at desc limit 100)x),
 'feed',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select offered,wanted,updated_at from holypay.deals where phase='verified' order by updated_at desc limit 5)x),
 'inbox',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select id,deal_id,action,read_at,created_at from holypay.inbox where recipient=uid order by id desc limit 30)x));
exception when unique_violation then return '{"error":"reserved"}';
end
$function$
;