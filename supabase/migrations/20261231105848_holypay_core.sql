-- A private ledger for peer proposals. No custody or payment confirmation.
create schema holypay;
revoke all on schema holypay from public, anon, authenticated;
grant usage on schema holypay to service_role;

create table holypay.members (
 id bigint primary key check(id>0),
 display_name text not null,
 handle text,
 joined_at timestamptz not null default now(),
 synced_at timestamptz,
 blocked boolean not null default false,
 notify boolean not null default true,
 window_start timestamptz not null default now(),
 attempts integer not null default 0
);
create table holypay.config (
 singleton boolean primary key default true check(singleton),
 paused boolean not null default false
);
insert into holypay.config default values;
create table holypay.assets (
 owner_id bigint not null references holypay.members,
 slug text not null check(slug ~ '^[a-z0-9_]{1,72}-[0-9]{1,16}$'),
 title text not null, model text not null,
 primary key(owner_id,slug)
);
create table holypay.deals (
 id uuid primary key default gen_random_uuid(),
 creator bigint not null references holypay.members,
 peer bigint references holypay.members,
 offered text not null,
 wanted text,
 phase text not null default 'open' check(phase in ('open','proposed','agreed','disputed','cancelled','verified','expired')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 valid_to timestamptz not null default now()+interval '24 hours',
 check(peer is null or peer<>creator),
 check((peer is null)=(wanted is null)),
 check(wanted is null or wanted<>offered)
);
create index hp_deals_creator on holypay.deals(creator,updated_at desc);
create index hp_deals_peer on holypay.deals(peer,updated_at desc);
create index hp_deals_expiry on holypay.deals(valid_to) where phase in ('open','proposed');
create index hp_deals_latest on holypay.deals(updated_at desc);
create table holypay.locks (
 slug text primary key,
 deal_id uuid not null references holypay.deals,
 actor bigint not null references holypay.members,
 unique(deal_id,actor)
);
create index hp_lock_actor on holypay.locks(actor);
create table holypay.events (
 id bigint generated always as identity primary key,
 deal_id uuid references holypay.deals,
 actor bigint references holypay.members,
 action text not null,
 created_at timestamptz not null default now()
);
create index hp_events_deal on holypay.events(deal_id,id desc);
create index hp_events_actor on holypay.events(actor,id desc);
create table holypay.inbox (
 id bigint generated always as identity primary key,
 recipient bigint not null references holypay.members,
 deal_id uuid references holypay.deals,
 action text not null,
 read_at timestamptz,
 created_at timestamptz not null default now()
);
create index hp_inbox_user on holypay.inbox(recipient,id desc);
create index hp_inbox_deal on holypay.inbox(deal_id);
create table holypay.tickets (
 id uuid primary key default gen_random_uuid(), author bigint not null references holypay.members,
 body text not null check(char_length(body) between 2 and 600),
 created_at timestamptz not null default now(), closed_at timestamptz
);
create index hp_tickets_user on holypay.tickets(author,created_at desc);
create index hp_tickets_open on holypay.tickets(created_at) where closed_at is null;

do $$
declare t text;
begin
 foreach t in array array['members','config','assets','deals','locks','events','inbox','tickets'] loop
   execute format('alter table holypay.%I enable row level security',t);
 end loop;
end $$;
revoke all on all tables in schema holypay from public,anon,authenticated;
grant select,insert,update,delete on all tables in schema holypay to service_role;
grant usage,select on all sequences in schema holypay to service_role;

-- Only a server-authenticated Telegram identity can enter here via the Edge Function.
create function public.holypay_api(uid bigint, display_name text, handle text, is_admin boolean, op text, payload jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 me holypay.members%rowtype;
 d holypay.deals%rowtype;
 gone holypay.deals%rowtype;
 ident uuid; gift text; audit text; recipient bigint; target bigint;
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
 if paused_now and op in ('create','join','agree') then return '{"error":"paused"}';end if;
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
 if op='sync' then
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
     update holypay.tickets set closed_at=now() where id=(payload->>'id')::uuid and closed_at is null returning author into recipient;
     if not found then return '{"error":"not_found"}';end if;
     insert into holypay.inbox(recipient,action) values(recipient,'resolved');
     audit:='resolved:'||(payload->>'id');
   else
     return jsonb_build_object(
       'counts',jsonb_build_object('members',(select count(*) from holypay.members),'active',(select count(*) from holypay.deals where phase in ('open','proposed','agreed')),'verified',(select count(*) from holypay.deals where phase='verified')),
       'paused',paused_now,
       'members',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select id,handle,display_name,blocked from holypay.members order by joined_at desc limit 60)x),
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
 'gifts',(select coalesce(jsonb_agg(to_jsonb(x) order by x.slug),'[]') from
  (select a.slug,a.title,a.model,l.deal_id as locked from holypay.assets a left join holypay.locks l on a.slug=l.slug and l.actor=uid where a.owner_id=uid)x),
 'deals',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select * from holypay.deals where creator=uid or peer=uid order by (phase in ('open','proposed','agreed','disputed')) desc, updated_at desc limit 100)x),
 'feed',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select offered,wanted,updated_at from holypay.deals where phase='verified' order by updated_at desc limit 5)x),
 'inbox',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from
    (select id,deal_id,action,read_at,created_at from holypay.inbox where recipient=uid order by id desc limit 30)x));
exception when unique_violation then return '{"error":"reserved"}';
end
$$;
revoke all on function public.holypay_api(bigint,text,text,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.holypay_api(bigint,text,text,boolean,text,jsonb) to service_role;
