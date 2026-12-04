# Backend–Frontend Integration Contract

## Trusted project identities

| Deployment | Supabase project reference |
| --- | --- |
| Vercel Production | `idtnlninotxwqpznbwur` |
| Vercel Preview | `otmaxtjstvbfckpgbwdi` |
| Vercel Development | `otmaxtjstvbfckpgbwdi` |
| Local development | Staging by default |

The Next.js config injects the non-secret deployment label as `NEXT_PUBLIC_VERCEL_ENV` so browser and server code use the same target. Production resolves to the Production project; Preview, Development, and local development resolve to staging. The server also rejects disagreement between the server-side and browser-visible environment markers. An explicitly configured project reference or URL that disagrees with the deployment target fails closed.

The staging URL is derived as `https://otmaxtjstvbfckpgbwdi.supabase.co` when Preview/Development do not have a target-specific `NEXT_PUBLIC_SUPABASE_URL`. Production retains its existing Production-scoped URL.

## Public configuration

- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is target-specific: Production uses its Production key; Preview and Development use the staging publishable key.
- `NEXT_PUBLIC_SUPABASE_URL` is Production-scoped. Preview and Development use the staging URL derived from the fixed project reference.
- `NEXT_PUBLIC_SUPABASE_PROJECT_REF` is an optional explicit assertion. If set, it must match the project assigned to the deployment target.

Publishable keys are intended for public clients. Never place a Supabase secret or service-role key in a `NEXT_PUBLIC_*` variable.

## Privileged server configuration

`SUPABASE_SERVICE_ROLE_KEY` is server-only and bypasses RLS. The admin client also requires `SUPABASE_URL` to be present and exactly match the application URL. Vercel keeps `SUPABASE_URL` Production-scoped, so Preview/Development admin calls fail closed when no matching URL is present.

A follow-up Vercel environment audit found a `SUPABASE_SERVICE_ROLE_KEY` variable still scoped to Preview. The admin client guard prevents its use without a matching Preview `SUPABASE_URL`, but the credential remains available to Preview runtime code and should be removed from that target before treating isolation as complete. The Vercel connector available here can inspect and edit environment variables but does not expose a delete operation, so this removal remains an explicit dashboard-side action.

Do not copy the Production service-role key into Preview or Development.

## Session and data access

- New schema-verified browser/server services use generated `Database` types from the staging schema. Existing application clients remain untyped until the staging catalog is reconciled with the full application schema; the first typed build exposed legacy route/schema mismatches, so global typing is intentionally deferred rather than hidden with unsafe casts.
- The Next.js proxy validates the JWT with `auth.getClaims()` before treating the subject as authenticated.
- Role decisions use the central role catalog and server-managed `app_metadata` owner flag.
- Profile reads use the cookie-bound user client and remain subject to PostgreSQL RLS.
- Missing profile rows, RLS errors, and missing permissions fail closed.

## Staging readiness observed during this integration

The connected staging project is healthy and has 28 public tables. RLS and FORCE RLS are enabled on all 28. A read-only catalog query executed as the `postgres` inspection role returned **zero public RLS policies**. The project currently has only the `20261106211724` closed-staging-foundation migration recorded.

This is a deliberately restrictive baseline, not an application-ready authorization model. Do not add broad policies or weaken RLS to make the frontend appear functional. User-facing database integration tests remain blocked until the approved staging policy/role baseline is installed and independently validated.

## CI and release boundaries

- This PR makes no database schema changes and does not apply migrations.
- Preview and Development use staging project identity and publishable credentials.
- Production URL and publishable credentials remain Production-scoped.
- Preview and Development have no privileged service-role project binding.
- Unit/contract tests and the normal CI build run without database credentials.
- Hosted Auth/PostgREST/Storage acceptance must be a separate staging-only gate.
- A direct PostgreSQL GitHub Actions connection still requires a dedicated staging-only `STAGING_DATABASE_URL`; never substitute a Production connection string.

## Direct PostgreSQL CI connector

The `Validate staging database connector` workflow checks the repository Actions secret without printing it. It verifies the PostgreSQL URI scheme, TLS requirement, and staging project identity before making a read-only PostgreSQL catalog query.

If URL parsing fails, rotate the staging database password in the Supabase staging project and copy a fresh connection URI from its **Connect** dialog. Store the complete URI as the repository Actions secret named `STAGING_DATABASE_URL`, without surrounding quotes or whitespace. If entering the password manually, percent-encode reserved characters before inserting it into the URI. Do not reuse a Production password or connection string.

The validation workflow reports only safe status information. It never prints the secret, password, or complete connection URI.
