-- Public & business onboarding readiness + platform-owner root authority.
--
-- Applies identically to staging (otmaxtjstvbfckpgbwdi) and production
-- (idtnlninotxwqpznbwur). Staging received the first five items through the
-- hardened staging completion on 2026-12-10; every statement here is
-- idempotent so the same file converges both environments.
--
-- 1. Owner authority is read live from auth.users (JSON boolean true), never
--    from a JWT snapshot, and permission checks reject unregistered names.
-- 2. profiles read/write policies consult live owner authority.
-- 3. PUBLIC holds no routine EXECUTE; trigger routines are not client-callable.
-- 4. Clients hold no MAINTAIN/TRUNCATE/REFERENCES/TRIGGER; FORCE RLS everywhere.
-- 5. AI audit log is append-only (ported from staging to production).
-- 6. Users cannot edit their own verification, score or enforcement fields
--    (supersedes PR #35; same trigger body).
-- 7. Usernames: lowercase [a-z0-9_], 3-33 chars, reserved authority names
--    blocked for everyone except the platform owner and trusted server roles.
-- 8. Platform owner may manage any organization's members (never the
--    organization 'owner' membership row itself, which stays trigger-seeded).

set local search_path = '';

-- 1. Live, strict owner authority --------------------------------------------
create or replace function private.is_platform_owner(check_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = check_user_id and raw_app_meta_data -> 'platform_owner' = 'true'::jsonb
  );
$$;

create or replace function public.has_permission(p_permission text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.role_permissions rp
    where rp.permission = p_permission
      and (public.is_platform_owner() or rp.role::text = public.current_platform_role()::text)
  );
$$;

-- 2. Profile policies use live owner authority -------------------------------
alter policy profiles_owner_read on public.profiles to authenticated
  using (id = (select auth.uid()) or is_public = true or (select public.is_platform_owner()));
alter policy profiles_owner_write on public.profiles to authenticated
  using (id = (select auth.uid()) or (select public.is_platform_owner()))
  with check (id = (select auth.uid()) or (select public.is_platform_owner()));

-- 5. Append-only AI audit log -------------------------------------------------
create or replace function public.reject_ai_audit_mutation()
returns trigger language plpgsql set search_path = ''
as $$
begin
  raise exception 'AI audit records are append-only' using errcode = '42501';
end;
$$;
drop trigger if exists ai_audit_immutable on public.ai_audit_logs;
create trigger ai_audit_immutable before update or delete on public.ai_audit_logs
  for each row execute function public.reject_ai_audit_mutation();

-- 6. Profile review / enforcement fields --------------------------------------
create or replace function private.guard_profile_review_fields()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if current_user in ('service_role', 'postgres', 'supabase_admin') or public.is_platform_owner() then
    return new;
  end if;
  if new.verification_status is distinct from old.verification_status
     or new.trust_score is distinct from old.trust_score
     or new.transparency_score is distinct from old.transparency_score
     or new.account_status is distinct from old.account_status
     or new.status_reason is distinct from old.status_reason
     or new.status_until is distinct from old.status_until
     or new.last_moderated_at is distinct from old.last_moderated_at
     or new.created_at is distinct from old.created_at then
    raise exception using errcode = '42501',
      message = 'Profile review and enforcement fields require authorized administration';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_profile_review_fields on public.profiles;
create trigger guard_profile_review_fields before update on public.profiles
  for each row execute function private.guard_profile_review_fields();

-- 7. Username rules ----------------------------------------------------------
-- 33 = 24-char base + '_' + 8-char id suffix produced by handle_new_user_profile.
alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format
  check (username ~ '^[a-z0-9_]{3,33}$') not valid;
alter table public.profiles validate constraint profiles_username_format;

create or replace function private.guard_reserved_username()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.username is not distinct from old.username then
    return new;
  end if;
  if current_user in ('service_role', 'postgres', 'supabase_admin') or public.is_platform_owner() then
    return new;
  end if;
  if new.username = any (array[
       'admin','administrator','owner','root','superuser','system','staff','support',
       'help','moderator','mod','official','security','verified','api','null',
       'greenlist','thegreenlist','the_greenlist','green_list','the_green_list',
       'thegreenlist_online','greenlist_official','platform','team'
     ]) then
    raise exception using errcode = '23514', message = 'That username is reserved';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_reserved_username on public.profiles;
create trigger guard_reserved_username before insert or update of username on public.profiles
  for each row execute function private.guard_reserved_username();

-- 7b. Signup username generation: lowercase BEFORE stripping, so capital
-- letters are kept (previously "John.Smith" became "ohn_mith").
create or replace function public.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path = 'public'
as $$
declare
  base_username text;
  final_username text;
begin
  base_username := regexp_replace(
    lower(coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
      nullif(split_part(new.email, '@', 1), ''),
      'user'
    )),
    '[^a-z0-9_]+', '_', 'g'
  );
  base_username := trim(both '_' from base_username);
  if base_username is null or base_username = '' then
    base_username := 'user';
  end if;
  final_username := left(base_username, 24) || '_' || replace(left(new.id::text, 8), '-', '');

  insert into public.profiles (id, username, display_name, role, verification_status, is_public, is_anonymous_allowed)
  values (
    new.id,
    final_username,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      final_username
    ),
    'USER', 'unverified', true, true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 8. Platform owner can administer organization membership --------------------
create or replace function public.can_manage_organization_members(p_organization_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_platform_owner()
    or exists (
      select 1 from public.business_profiles b
      where b.id = p_organization_id and b.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.organization_memberships m
      where m.organization_id = p_organization_id and m.user_id = auth.uid()
        and m.status = 'active' and m.role in ('owner', 'admin')
    );
$$;

-- 3 & 4. Privilege hardening (run last so new routines are covered) -------------
revoke execute on all functions in schema public, private from public;
revoke maintain, truncate, references, trigger on all tables in schema public, private from anon, authenticated;
do $$
declare obj record;
begin
  for obj in
    select p.oid::regprocedure as signature
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private')
      and p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype)
  loop
    execute format('revoke execute on function %s from anon, authenticated', obj.signature);
  end loop;
  for obj in
    select n.nspname, c.relname
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'private') and c.relkind in ('r', 'p')
  loop
    execute format('alter table %I.%I enable row level security', obj.nspname, obj.relname);
    execute format('alter table %I.%I force row level security', obj.nspname, obj.relname);
  end loop;
end;
$$;

-- Private helper functions must stay callable by the definer helpers only.
revoke execute on function private.guard_profile_review_fields() from anon, authenticated;
revoke execute on function private.guard_reserved_username() from anon, authenticated;
