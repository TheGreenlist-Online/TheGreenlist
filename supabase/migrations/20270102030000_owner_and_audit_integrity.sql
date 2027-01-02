-- Apply transactionally as the migration role. Schema-local revokes alone
-- cannot remove PostgreSQL's global PUBLIC default.
alter default privileges revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public, private revoke execute on functions from public, anon, authenticated;

-- Pin the unique live identity once. No cascade or automatic reassignment.
create table private.platform_owner_identity (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null
);
alter table private.platform_owner_identity enable row level security;
alter table private.platform_owner_identity force row level security;
revoke all on private.platform_owner_identity from public, anon, authenticated, service_role;
do $$
declare owner_id uuid;
begin
  select id into strict owner_id from auth.users
    where raw_app_meta_data -> 'platform_owner' = 'true'::jsonb;
  insert into private.platform_owner_identity(user_id) values (owner_id);
end $$;

create or replace function private.is_platform_owner(check_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u join private.platform_owner_identity i on i.user_id = u.id
    where u.id = check_user_id and u.raw_app_meta_data -> 'platform_owner' = 'true'::jsonb
  );
$$;

do $$
begin
  if not exists (
    select from pg_constraint c join pg_class t on t.oid = c.conrelid
    where c.conname = 'ai_audit_logs_user_id_fkey' and c.contype = 'f'
      and c.convalidated and c.confdeltype = 'n'
      and c.conrelid = 'public.ai_audit_logs'::regclass
      and c.confrelid = 'auth.users'::regclass
      and c.conkey = array[(select attnum from pg_attribute where attrelid=c.conrelid and attname='user_id')]
      and c.confkey = array[(select attnum from pg_attribute where attrelid=c.confrelid and attname='id')]
      and t.relowner = current_user::regrole
  ) then
    raise exception 'Unexpected AI audit ownership or Auth deletion constraint';
  end if;
end $$;

-- RI triggers run as the referencing table owner. Keep this security invoker.
create or replace function public.reject_ai_audit_mutation()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and pg_trigger_depth() > 1
     and current_user::regrole = (select relowner from pg_class where oid = tg_relid) then
    if old.user_id is not null and new.user_id is null
       and (to_jsonb(new) - 'user_id') = (to_jsonb(old) - 'user_id')
       and not exists (select from auth.users where id = old.user_id) then
      return new;
    end if;
  end if;
  raise exception 'AI audit records are append-only' using errcode = '42501';
end $$;
create trigger ai_audit_no_truncate before truncate on public.ai_audit_logs
  for each statement execute function public.reject_ai_audit_mutation();
revoke update, delete, truncate, trigger on public.ai_audit_logs from public, anon, authenticated, service_role;
revoke execute on function public.reject_ai_audit_mutation() from public, anon, authenticated, service_role;
