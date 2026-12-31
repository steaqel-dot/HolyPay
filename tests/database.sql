-- Exercise real RPC permissions and state transitions without leaving any sample transactions.
begin;
set local role service_role;
do $test$
declare
 a bigint:=810000000000001; b bigint:=810000000000002; c bigint:=810000000000003;
 x jsonb; k jsonb; z uuid;
begin
 if has_function_privilege('anon','public.holypay_api(bigint,text,text,boolean,text,jsonb)','EXECUTE') or
    has_function_privilege('authenticated','public.holypay_api(bigint,text,text,boolean,text,jsonb)','EXECUTE')
 then raise exception 'unexpected public execution';end if;
 x:=public.holypay_api(a,'Test A',null,false,'sync','{"gifts":[{"slug":"box-123","title":"Box","model":"A"}],"started":3000000000000}');
 if x#>>'{gifts,0,slug}' is distinct from 'box-123' then raise exception 'sync %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'sync','{"gifts":[{"slug":"car-311","title":"Car","model":"B"}],"started":3000000000000}');
 x:=public.holypay_api(a,'Test A',null,false,'create','{"gift":"box-123"}');
 z:=(x->>'focus')::uuid; k:=jsonb_build_object('id',z);
 if z is null then raise exception 'no deal %',x;end if;
 x:=public.holypay_api(a,'Test A',null,false,'create','{"gift":"box-123"}');
 if x->>'error' is distinct from 'reserved' then raise exception 'duplicate %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'preview',k);
 if x#>>'{preview,offered}' is distinct from 'box-123' then raise exception 'invite %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'join',k||'{"gift":"car-311"}');
 if x#>>'{deals,0,phase}' is distinct from 'proposed' then raise exception 'join %',x;end if;
 x:=public.holypay_api(c,'Test C',null,false,'cancel',k);
 if x->>'error' is distinct from 'not_found' then raise exception 'other user';end if;
 x:=public.holypay_api(b,'Test B',null,false,'agree',k);
 if x->>'error' is distinct from 'state' then raise exception 'self approval';end if;
 x:=public.holypay_api(a,'Test A',null,false,'agree',k);
 if x->>'event' is distinct from 'agreed' then raise exception 'agree %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'applycheck',k||'{"outcome":"partial"}');
 if x->>'event' is distinct from 'disputed' then raise exception 'partial %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'applycheck',k||'{"outcome":"swapped","receivedA":{"title":"Car","model":"B"},"receivedB":{"title":"Box","model":"A"}}');
 if x->>'event' is distinct from 'verified' or (select count(*) from holypay.locks where deal_id=z)<>0 then raise exception 'verify %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'create','{"gift":"box-123"}');
 x:=public.holypay_api(b,'Test B',null,false,'cancel',jsonb_build_object('id',x->>'focus'));
 if x->>'event' is distinct from 'cancelled' then raise exception 'cancel %',x;end if;
 x:=public.holypay_api(b,'Test B',null,false,'admin','{}');
 if x->>'error' is distinct from 'forbidden' then raise exception 'no admin';end if;
 perform public.holypay_api(b,'Test B',null,false,'help','{"body":"test case"}');
 x:=public.holypay_api(c,'Owner',null,true,'admin','{}');
 if not x?'counts' then raise exception 'admin %',x;end if;
end
$test$;
select 'passed' as state_machine;
rollback;
