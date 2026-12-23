# October 30 Data API grants audit (2026-10-23)

Historical October audit; **hosted staging release gate remains blocked.** December 23 branch-only reconciliation does not reverify or change either hosted database.

Supabase project: `idtnlninotxwqpznbwur`. Read-only inspection found 28 public tables, all with RLS enabled. `organization_memberships` and `organization_verification_requests` already exist in production with explicit authenticated privileges. Reconcile actual migration history before replaying PR #29. The Supabase branch named `main` reports `MIGRATIONS_FAILED`; do not use it as proof of staging parity.

## PR #31 review

- `20261003180000_free_tier_entitlements.sql`: explicit authenticated SELECT on `entitlement_limits`, `entitlement_adjustments`, `ai_usage_events`; restricted writes on limits and adjustments via RLS; usage inserts intentionally only through a function.
- `20261003190000_records_ingestion_pipeline.sql`: explicitly revokes anonymous/authenticated table access then grants authenticated SELECT on eight ingestion tables under reviewer RLS; column-scoped UPDATE on `editorial_drafts`; grants public SELECT on `published_records`. No general anonymous access to raw ingestion tables.
- `20261003200000_onboarding_profile_fields.sql`: explicit authenticated EXECUTE on `complete_onboarding`.
- No missing automatic table grant confirmed in these migrations. Do not add broad grants as a precaution.

## Staging gate

1. Use the designated isolated staging environment and the reviewed baseline/recovery workflow from PR #60. Reconcile its manifest, the PR #66 migration ledger, and actual live catalogs once available; do not replay historical migrations on top of an already captured schema.
2. Apply only separately approved, proven-missing migrations in the reviewed order **only on staging**, recording exact migration versions and checks.
3. Query `information_schema.role_table_grants`, `pg_class.relrowsecurity`, `pg_policies`, `pg_proc.proacl` and view definitions. Confirm every newly created table has explicit intended privileges, including `service_role` as applicable.
4. Run real JWT/API tests for anonymous, ordinary user, organization owner/admin/editor/viewer, unrelated user, reviewer and service role. Test SELECT/INSERT/UPDATE/DELETE both allowed and denied. Include RPC access, column-level draft update denial, COA privacy, report privacy and published-record visibility.
5. Require positive and negative assertions; RLS-only SQL tests do not substitute for PostgREST calls. Verify schema resets under the new default-grant behavior.
6. If a concrete missing privilege is proven, add a narrowly scoped additive migration on this branch, paired with a regression test. Do not modify historical deployed migrations or weaken RLS.
7. Merge only after staging parity, migration success, all required checks, reviewer approval and a documented rollback plan. Production migration promotion requires a separate decision.

## Completed legacy-table grant cleanup

Broad table grants on `public.audit_logs`, `public.automation_jobs` and `public.business_documents` are removed for `anon` and `authenticated`; privileged access for `service_role` and `postgres` remains. Existing user-session application routes still require authenticated SELECT on `audit_logs`, SELECT for both roles on `business_documents`, and authenticated INSERT/UPDATE on `business_documents`, subject to existing RLS and review guards.

Migration `20261024060000_revoke_legacy_data_api_grants.sql` enforces these narrowly scoped grants without changing privileged-role grants or RLS policies. The previously validated blanket revocation does not establish application regression coverage or clear the separate staging gate above.

## December 23 branch-only reconciliation

The exact migration does **not** revoke every client privilege indefinitely. Its intended table-level ACL matrix is:

| Table | anon | authenticated |
|---|---|---|
| audit_logs | none | SELECT (audit permission RLS) |
| automation_jobs | none | none |
| business_documents | SELECT (published/visible row RLS) | SELECT, INSERT, UPDATE (ownership/staff RLS and review guards) |

No DELETE, TRUNCATE, REFERENCES, TRIGGER or MAINTAIN privileges remain for these client roles. The migration leaves postgres/service_role permissions and RLS unchanged. A table grant does not confer access to every row or the private Storage object.

Local PGlite 0.3.14 regression on December 23: 2/2 tests passed. The matrix is checked including MAINTAIN, repeated application, unrelated/privileged grants, preserved RLS policy and FORCE RLS metadata, and representative positive/negative caller operations. The RLS fixture is deliberately synthetic; this is not evidence of the hosted policy, signed JWT or Storage HTTP behavior.

### Outstanding release blocker: moderation audit write

The existing `src/app/api/admin/moderation-queue/route.ts` PATCH handler attempts to insert into `audit_logs` through its user-session client and does not check the insert result. The intended ACL denies client INSERT; the captured baseline also only shows an audit-read policy. Confirm whether an existing transactional audit trigger covers this exact path; otherwise use an authorized transactional server/database operation that atomically records moderation and its audit event. Do not re-grant general client INSERT merely to repair the handler. Add a regression proving failed audit writes cannot silently report a successful moderation mutation. This remains a blocker before merge; no hosted assumptions or changes are made here.
