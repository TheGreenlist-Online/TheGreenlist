# Supabase Setup Guide

## Overview

The Green List uses Supabase PostgreSQL, Auth and private Storage. A project with a URL and key alone is not an application-ready database. Avoid connecting an incomplete baseline to the frontend.

## 1. Select an isolated non-production project

Use disposable local Supabase or the designated staging project (`otmaxtjstvbfckpgbwdi`) only under an approved staging test plan. Production (`idtnlninotxwqpznbwur`) is not a development target. Do not copy production user data, private files, or credentials.

If the hosted projects are unavailable, run credential-free repository checks and disposable PostgreSQL 17 baseline tests where available; record hosted checks as blocked, not passed.

## 2. Obtain browser-safe configuration

From the same non-production project's API settings, obtain its project URL and publishable key (legacy anon key only if necessary). A secret or service-role key bypasses ordinary RLS and is not a substitute for testing a user's session. Do not copy privileged production credentials. Keep privileged values server-only and scoped to an approved task.

## 3. Environment Variables

Copy `.env.example` to `.env.local` and replace its production URLs and placeholders before running anything. Never commit the resulting file.

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<non-production-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<non-production-publishable-key>
COA_INTAKE_ENABLED=false
```

Use a URL appropriate to your local Supabase instance when developing locally. Verify the URL, key, and any optional server-side configuration all belong to the same intended non-production environment. Do not set a direct database URL or privileged key for ordinary client/session tests. The deployment-target pinning changes are tracked separately in [PR #64](https://github.com/TheGreenlist-Online/TheGreenlist/pull/64); do not weaken an identity check to make configuration work.

## 4. Redirect URL Allowlist

Configure only the actual non-production site origin and Auth callback used by that environment, for example `http://localhost:3000` and `http://localhost:3000/auth/callback` for local development. For a protected Preview, use its specific origin and used callback path. Never use production as the return destination for staging authentication.

## 5. Database Setup

**Do not replay the entire `supabase/migrations` directory into an empty or already-populated project.** The oldest checked-in migrations assume existing application tables. Historical production migration records and filenames are not a complete fresh-install chain.

### Fresh disposable environment

- Review [PR #60 — staging baseline gate and replay bundle](https://github.com/TheGreenlist-Online/TheGreenlist/pull/60) and its exact-head replay instructions and manifest. It contains the captured baseline needed for a schema-only reconstruction and is still pending review.
- Use the reviewed manifest order, verified checksums and included-in-baseline decisions, not a wildcard over historical migration files. Run the disposable PostgreSQL 17 replay and rollback controls first. Do not run pending candidate SQL against a hosted database solely because the disposable replay passes.
- The historical bootstrap plus completion and later parity work have separate status: [PR #66 — database parity and onboarding](https://github.com/TheGreenlist-Online/TheGreenlist/pull/66) records the reported hosted completion and migration ledger. Reconcile that ledger with the reviewed baseline; apply only separately approved later changes that are not captured in the baseline.
- Stop if the baseline, manifest, target identity, or approved migration order cannot be established. Neither pending PR is authorization to apply migrations.

### Existing non-production database

- Inventory actual schema, migration records, RLS, table/routine grants, triggers, views, and Storage before proposing any SQL.
- Compare with the reviewed baseline and ledger. Do not blindly reapply historical migrations, rename migration history, or copy production data. Apply only reviewed, proven-missing changes under explicit staging authorization, with rollback checks.
- Record exact migration versions and test results. Require role-based positive and negative tests and real signed-JWT/PostgREST/Storage checks before declaring hosted acceptance complete. The [production release plan](release-next-steps-2026-10-19.md) defines the separate release gates.

## 6. Storage and Auth Setup

Confirm the expected private buckets (`evidence`, `business-documents`, `education-materials`, `coa-sources`) and reviewed object policies are present in the intended environment. Do not create public buckets or broad policies to clear errors. Confirm signup/profile triggers, ownership, role checks, and callback configuration. A service-role request is not evidence of ordinary-user authorization.

## 7. Start development

Only after confirming non-production identity, valid browser-safe configuration, reviewed schema and access prerequisites, run `npm run dev`. Keep COA intake off and do not treat a successful build or loading homepage as hosted acceptance.

## Security Considerations

- See [Role-based access control](./rbac.md) for the canonical permission map.
- Keep evidence and private reports private; use reviewed RLS and server-side authorization.
- Never expose secret/service-role keys to the browser.
- If setup, migration, Auth, or Storage checks fail, stop and record the actual blocker. Never redirect to production or remove security controls as a workaround.
