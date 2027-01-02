# Owner-only ROOT_AUTHORITY: MFA rollout

Status: enrollment/test preparation only, not an activation or release.

## Observed hosted state (2027-01-01)
Read-only aggregate checks returned one strict JSON-boolean platform owner in each project and zero verified TOTP factors for the owner in each. Both owner helper definitions read the live account metadata; neither enforces MFA. No user identifiers, secrets or factor material were collected. Production remains unchanged.

## Enrollment gate
Use a protected Preview that has been independently verified against the staging project, sign in as the existing staging owner, and visit /auth/owner-security. This route refuses production and non-staging project URLs. Enroll a time-based authenticator manually on a trusted device, verify a code, sign out, and sign in again to verify a fresh AAL2 session. If verification fails or an existing / incomplete factor appears, stop for owner-directed recovery; do not disable factors or force a role. Keep factor secrets out of logs, screenshots, tracking and chat. Do not install session replay or field capture on this route.

## Required follow-up before ROOT_AUTHORITY can be called complete
- Separate immutable owner **identity** from an activated owner **session**. The existing private identity predicate is also used against target accounts to protect the owner from demotion; do not change it to a session check blindly.
- Enforce exactly one enrolled owner identity per environment, pinned to a server-controlled account UUID in a private, inaccessible singleton registry; bootstrap only from the uniquely confirmed current owner. Ordinary user, moderator, admin and service-key application APIs cannot assign, swap, delete, or impersonate the identity. Protect the account from ordinary account administration. Limit infrastructural recovery to the explicitly documented provider control plane; do not claim database owners or hosting provider administrators are technically incapable of changing their infrastructure.
- For root-only actions, require the live bound identity, a verified second factor, a valid non-revoked session and AAL2 from the trusted signed token; enforce in SQL/RLS and server APIs independently of UI. AAL1 cannot inherit root powers through its ADMIN profile, a forged JWT owner claim, or generic admin permission fallbacks. Never widen client grants or create an arbitrary SQL/RLS bypass.
- Inventory every owner call site and distinguish actor authorization from target identity protection. Reconcile server-side authorization with the live database. Explicitly enumerate root-only powers (e.g. role assignment, owner settings) instead of treating root as an unlimited permission.
- Retain audit immutability, fix the account-deletion FK conflict safely, and prevent privilege drift. Test actual forward migrations in disposable fixtures; reconcile with PR #72 and preserve its revoked grants. Add owner AAL1, owner AAL2, admin AAL2, forged JWT, zero/multiple owner, wrong-environment, revoked/stale session and factor-reset tests. Test role assignment and owner-target protections.
- Verify staging enrollment, login and negative tests first; use separate owner-authorized production enrollment and enforcement release with a documented rollback/recovery procedure. No enforcement before enrollment, and no production changes or merge on the basis of this enrollment-only change.
- ROOT_CUSTODIAN remains a separate dual-key, tightly scoped emergency recovery design, not a higher everyday application role. Both independent keys are controlled by the owner; no permanent unrestricted bypass.

References:
- https://supabase.com/docs/guides/auth/auth-mfa
- https://supabase.com/docs/guides/auth/auth-mfa/totp

## Pending database changes and verification

The forward migration 20270102030000 requires a transaction and the audit table owner with BYPASSRLS (also the owner of the existing identity helper). Rehearse on a disposable copy first. Confirm the single strict boolean owner independently in each environment before any authorized deployment. The registry pins that UUID even after metadata revocation. Restoring a flag on another account cannot transfer access. No client recovery or assignment API exists. Stop on bootstrap or FK drift and roll back the transaction. Never drop audit history to unblock deletion.

Default ACLs apply to the creating role. Review every other migration role separately before use and require explicit grants on new RPCs. Run `npm test` to exercise the actual authority, #72 and forward SQL in disposable PostgreSQL 17. Synthetic role, Auth and confidential table fixtures do not certify hosted policies, session behavior or concurrent Auth operations. The client serializes local MFA operations and reads current Auth status before cancellation. Auth exposes separate read and removal calls, so cross-session atomic cancellation requires provider support.

## Future hardware keys

Evaluate WebAuthn security keys after provider support and assurance semantics are verified. Require user verification, server-generated single-use challenges, exact origin and RP ID validation, and separate staging and production registrations. Test a backup key, revocation, lost-key recovery and fresh session assurance before activation. A registered credential alone grants no owner privileges.

ROOT_CUSTODIAN is a separate emergency recovery project. Require two independent owner-held keys, an explicit recovery action, short expiry and immutable audit evidence. No standing override or application role is introduced here.
