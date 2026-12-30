-- Private intake for legal, privacy, safety, and contact requests, plus
-- versioned policy acceptance. Server-only writes; no anon/authenticated
-- access to case contents. Submitters keep their case reference.
create table public.legal_cases (
  id uuid primary key default gen_random_uuid(),
  case_ref text not null unique check (case_ref ~ '^GL-[A-Z0-9]{2,5}-[0-9]{8}-[A-Z0-9]{6}$'),
  case_type text not null check (case_type in ('contact','dmca_notice','dmca_counter','privacy_request','abuse_report',
    'moderation_appeal','accessibility','security_report','correction','right_of_reply','business_attestation')),
  status text not null default 'received' check (status in ('received','needs_info','under_review','actioned','restored','rejected','closed')),
  submitter_user_id uuid references auth.users(id) on delete set null,
  submitter_name text not null check (char_length(submitter_name) <= 120),
  submitter_email text check (submitter_email is null or char_length(submitter_email) <= 254),
  details jsonb not null check (pg_column_size(details) <= 65536),
  source_ip_hash text check (source_ip_hash is null or source_ip_hash ~ '^[a-f0-9]{64}$'),
  notification_status text not null default 'pending' check (notification_status in ('pending','delivered','not_configured','failed')),
  legal_hold boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  -- Retention: DMCA records 3 years after close, everything else 24 months.
  retain_until timestamptz generated always as (
    case when closed_at is null then null
         when case_type in ('dmca_notice','dmca_counter') then ((closed_at at time zone 'UTC') + interval '3 years') at time zone 'UTC'
         else ((closed_at at time zone 'UTC') + interval '24 months') at time zone 'UTC' end) stored
);
create index legal_cases_type_status on public.legal_cases(case_type, status, created_at desc);
create index legal_cases_ip_recent on public.legal_cases(source_ip_hash, created_at desc);
alter table public.legal_cases enable row level security;
revoke all on public.legal_cases from public, anon, authenticated;
grant select, insert, update on public.legal_cases to service_role;

-- Append-only audit trail for case handling (who changed what, and why).
create table public.legal_case_events (
  id bigint generated always as identity primary key,
  case_id uuid not null references public.legal_cases(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event text not null check (char_length(event) <= 80),
  note text check (char_length(note) <= 4000),
  created_at timestamptz not null default now()
);
alter table public.legal_case_events enable row level security;
revoke all on public.legal_case_events from public, anon, authenticated;
grant select, insert on public.legal_case_events to service_role;

-- Abuse guard: at most 10 cases per source per hour.
create or replace function private.guard_legal_case_insert() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.source_ip_hash is not null then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.source_ip_hash, 1224));
    if (select count(*) from public.legal_cases where source_ip_hash = new.source_ip_hash
        and created_at > now() - interval '1 hour') >= 10 then
      raise exception using errcode = 'PT429', message = 'Intake rate limit reached';
    end if;
  end if;
  if new.status <> 'received' or new.closed_at is not null then
    raise exception using errcode = '42501', message = 'Cases must begin as received';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_legal_case_insert() from public, anon, authenticated;
create trigger guard_legal_case_insert before insert on public.legal_cases
for each row execute function private.guard_legal_case_insert();

-- Versioned acceptance of Terms and Privacy, with age confirmation.
create table public.policy_acceptances (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null check (terms_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  privacy_version text not null check (privacy_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  age_confirmed boolean not null check (age_confirmed),
  accepted_at timestamptz not null default now(),
  unique (user_id, terms_version, privacy_version)
);
alter table public.policy_acceptances enable row level security;
revoke all on public.policy_acceptances from public, anon, authenticated;
grant select on public.policy_acceptances to authenticated;
grant select, insert on public.policy_acceptances to service_role;
create policy policy_acceptance_owner_read on public.policy_acceptances for select to authenticated
using (user_id = (select auth.uid()));

-- COA submission authorization: publication approval is captured separately
-- from permission to submit privately, and never changes publication_status.
alter table public.coa_reports add column publication_consent boolean not null default false;
