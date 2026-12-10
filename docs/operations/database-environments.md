# Database environments, parity and the normal merge path

Last verified: 2026-12-10 (live catalog reads of both projects).

| | Staging | Production |
|---|---|---|
| Supabase project | `TheGreenlist-Staging` / `otmaxtjstvbfckpgbwdi` | `TheGreenlist` / `idtnlninotxwqpznbwur` |
| Region / Postgres | us-east-2 / 17.11 | us-east-2 / 17.6 |
| Data | Synthetic only. One account (platform owner). | Live. Never copy into staging. |
| App target | Vercel Preview / Development (see PR #64) | Vercel Production (`thegreenlist.online`) |

## Current state (2026-12-10)

Staging and production are now **catalog-identical** for everything the app
depends on. A side-by-side diff of both projects returned zero differences for:

| Object class | Count (each env) |
|---|---|
| Application tables, RLS enabled + FORCE RLS | 30 / 30 |
| RLS policies (public, private, storage) | 93 |
| Functions in `public`/`private` (definition + ACL hash) | 39 |
| Triggers (incl. `auth.users` signup trigger) | 36 |
| Table grants to `anon`/`authenticated` | 185 |
| Constraints / columns / indexes | 128 / 319 / 101 |
| Private storage buckets | 4 (`evidence`, `business-documents`, `education-materials`, `coa-sources`) |

### What changed today

1. **Staging completed.** Staging held only the closed (locked) foundation:
   tables with RLS and zero policies, grants, functions or buckets, so nothing
   could use it. The reviewed hardened completion candidate from PR #60
   (`scripts/build-staging-completion.py`, reviewed SHA-256
   `da647d08…71e9eb4`) was applied as migration `staging_completion_hardened`.
   Three narrow guard adjustments were needed because staging had changed after
   the candidate was reviewed; see "Applied deviations" below.
2. **Migration `20261210230000_public_onboarding_owner_authority`** applied to
   staging first, then production, after the same rollback-only acceptance test
   passed on both (`ALL_ONBOARDING_TESTS_PASSED`; nothing persisted):
   - Platform-owner authority is read live from `auth.users.raw_app_meta_data`
     (JSON boolean `true`), never from a JWT snapshot. A forged
     `app_metadata.platform_owner` claim is rejected.
   - `has_permission()` only grants registered permissions, including for the owner.
   - `profiles` read/write policies consult live owner authority.
   - Users can edit their display name, bio, avatar, privacy and username,
     but **not** `verification_status`, `trust_score`, `transparency_score`,
     `account_status`, `status_reason`, `status_until`, `last_moderated_at`
     (supersedes PR #35).
   - Usernames: `^[a-z0-9_]{3,33}$` (DB constraint; API allows 3–30) and a
     reserved-name list (`admin`, `owner`, `greenlist`, `support`, …) that only
     the platform owner or trusted server roles may use.
   - Signup username bug fixed: generation now lowercases before stripping,
     so `John.Smith@…` becomes `john_smith_<id>` instead of `ohn_mith_<id>`.
   - The platform owner can manage any organization's members
     (`can_manage_organization_members`). The organization `owner` membership
     row stays trigger-seeded and cannot be edited by clients.
   - AI audit log is append-only in both environments.
   - PUBLIC has no routine EXECUTE; trigger routines are not client-callable;
     clients hold no MAINTAIN/TRUNCATE/REFERENCES/TRIGGER; FORCE RLS on all tables.
3. Staging owner account (`mcarter136988@gmail.com`) received
   `platform_owner: true` and an ADMIN profile, matching production.

### Authority model (unchanged in spirit, now enforced identically)

- **Platform owner (root authority):** exactly one account per environment,
  flagged `platform_owner: true` in server-managed `app_metadata`. Only the
  service role / dashboard can set it. Only the owner can assign roles
  (`private.protect_profile_authority`, audit-logged), and the owner cannot be
  demoted from ADMIN.
- **Review (ADMIN, MODERATOR):** review and moderation permissions.
- **Operator (BUSINESS, CULTIVATOR, DISTRIBUTOR):** manage their own listings.
- **Community (USER):** default for every signup.

Public and business onboarding path: anyone signs up → a USER profile with a
generated username is created → they set their username/display name/bio →
any signed-in user can create an unverified business listing and is seeded as
its organization `owner` → verification, trust fields and operator roles are
granted only by review authority / the platform owner.

## Migration ledger

`supabase/migration-ledger.json` maps every repository migration file to the
version actually recorded in each project. Of the 19 historical repository
files, 12 are recorded in production under a different version than their
filename, 5 are not recorded in production at all (applied outside the history
or superseded), and 14 production migrations have no repository file. The
organization membership tables have no recorded migration anywhere. Staging is built from a **baseline**
(closed foundation + completion), so it records two baseline entries instead
of the historical chain. Do not replay historical migrations onto staging.

## Normal merge path (from 20261210230000 onward)

Every new schema change follows the same path so both histories stay identical:

1. Add `supabase/migrations/<UTC timestamp>_<name>.sql` (idempotent DDL) in a PR.
2. Run it on **staging** inside a rollback-only transaction with acceptance
   checks that end in a sentinel `raise exception`, then apply it to staging.
3. Run the same rollback test on **production**, then apply it to production.
4. Set the recorded version in both `supabase_migrations.schema_migrations` to
   the file's timestamp (tools that apply migrations stamp the current time).
5. Re-run the parity diff (policies, functions+ACL, triggers, grants, RLS,
   constraints, columns, indexes, buckets) and both security advisors.
6. Update the ledger, then merge the PR. Merging to `main` deploys the app to
   production via Vercel; it does not run database migrations.

## Open items (documented, not fabricated)

- **Leaked-password protection** is still disabled on both projects. It is an
  Auth dashboard setting (Authentication → Policies / Password security), not SQL.
- **Advisor WARN, intentional:** 9 role-check helpers (`has_permission`,
  `is_reviewer`, `is_platform_owner`, …) are SECURITY DEFINER and callable by
  `anon`/`authenticated` because RLS policies call them. They only report the
  caller's own status.
- **Advisor INFO, intentional:** `private.client_write_buckets` and
  `private.forum_review_context` have RLS with no policies; they are reached only
  through server-side definer functions, so deny-all is correct.
- **Hosted acceptance:** PR #60's gate still needs a dedicated read-only
  `STAGING_DATABASE_URL` secret and real signed-JWT / Storage HTTP / recovery
  tests. Today's tests were SQL-level role simulations, not hosted HTTP tests.
- **Production migrations outside the repo:** the organization membership /
  verification tables (PR #29 area) exist in production with no recorded
  migration. They are captured in the PR #60 baseline but not in
  `supabase/migrations`.
- **Staging Postgres is newer** (17.11 vs 17.6). Upgrade production from the
  Supabase dashboard during a maintenance window when convenient.

### Applied deviations from the reviewed staging candidate

The candidate's guards correctly refused to run against a staging project that
no longer matched the review. Each refusal was investigated, and the smallest
safe adjustment was made. Every attempt was atomic and fully rolled back until
the final success:

1. Allowed exactly one pre-existing Auth user (`5f04558f-…`, the platform
   owner's own staging signup from 2026-11-30) instead of requiring zero.
2. Accepted one known addition made after review: the
   `public.reject_ai_audit_mutation()` function and the `ai_audit_immutable`
   trigger (fingerprint sections 09/10/16 pinned to their exact observed hashes).
3. Raised the final inventory counts by that same addition (36→37 routines, 22→23 triggers).
