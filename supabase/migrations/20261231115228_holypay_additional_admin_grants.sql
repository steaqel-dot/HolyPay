begin;
create table holypay.admin_grants (
  member_id bigint primary key references holypay.members(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table holypay.admin_grants enable row level security;
revoke all on table holypay.admin_grants from public, anon, authenticated;
grant usage on schema holypay to service_role;
grant select on table holypay.admin_grants to service_role;
create function public.holypay_has_admin_grant(p_member_id bigint)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
 select exists (
   select 1 from holypay.admin_grants g
   where g.member_id = p_member_id
 );
$$;
revoke all on function public.holypay_has_admin_grant(bigint) from public, anon, authenticated;
grant execute on function public.holypay_has_admin_grant(bigint) to service_role;
commit;
