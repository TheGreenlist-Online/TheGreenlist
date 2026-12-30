# Reporting privacy and analytics boundary

**Status:** PageSense activation blocked pending isolation review. This change keeps marketing tracking out of the shared application. It does not configure a vendor, enable tracking, or change the report submission API, anonymity semantics, Supabase, RLS or production settings.

## Why this is a hard boundary

The Next.js root layout and persistent site header are shared by the public pages and sensitive account/reporting routes. Client-side links and router transitions can reuse the same document. A script loaded on a public route can remain in memory after a component unmounts, with listeners, timers, cookies, pending requests or storage. A route exclusion or form-field mask is not a reliable isolation boundary for an arbitrary third-party script.

The supplied PageSense bootstrap also hides the whole document until its remote script loads or a ten-second fallback expires. Do not embed it. A vendor failure must never prevent someone from reading or filing a report.

The report page states that reports are private on receipt. The form contains incident details, locations, business names and a public-anonymity choice, and persists drafts via the first-party draft API. Public anonymity does not mean anonymity from authorized reviewers. Neither submitted nor unsent private input is eligible for marketing measurement.

## Enforcement

- No PageSense script, SDK, tag-manager injection, replay, heatmaps, form analytics, or marketing conversion pixels in the application (including the homepage and public directory).
- Remove the globally mounted Vercel Speed Insights component as a conservative precaution against route-level performance telemetry in private workflows. This is not a finding that Speed Insights records form fields. Leave the existing package dependency inert for now; do not re-enable it without review.
- No marketing tracking of authenticated or anonymous users, search terms, identity, private drafts, report IDs, COA evidence/PDFs/scans, login/reset/registration, business claims, journals, messages, administrative or ROOT_CUSTODIAN activities. Also protect future routes and public-form entry points by default.
- Do not pass these values through tracking URLs, query strings, referrers, custom dimensions, event payloads, session identifiers, screenshots, or cross-origin messages.
- Do not demand consent or add analytics dependencies to the submission flow. Preserve first-party authorization, anti-abuse controls, evidence handling and required audit records; they are distinct from marketing analytics.
- The automated source guard detects obvious known PageSense and Speed Insights integrations. It is a regression tripwire, not proof of all outbound traffic, vendor behavior, or externally injected tags.

## Optional future marketing experiment

Only consider a separate, static, public marketing document on an isolated origin that does not share application session cookies, browser storage, authenticated DOM, identifiers, user input, or service workers. Do not assume a sibling subdomain is isolated until parent-domain cookies and deployment controls have been verified. Navigation to the records app must use a new document without tracking parameters, cross-window access or revealing referrers. No reporting, login, search, forms, account controls, records or uploads on the experiment document.

Before activation:

1. Verify the vendor's current data collection, retention, subprocessors, data transfer and deletion controls. Keep recordings, form analytics and identity linkage off. Complete the privacy/cookie disclosures and consent/withdrawal UX before any optional vendor request. Make declining analytics equally easy; do not hide the site while it loads.
2. Keep PageSense disabled by default everywhere; use synthetic data only on a separately isolated test deployment. Review Vercel, Cloudflare, tag managers, CSP and any other injection points. Do not widen the application's CSP to allow vendor domains. Verify no shared cookies or IDs and use a restrictive referrer policy.
3. Capture browser-network evidence for initial load, client navigation, direct visits, back/forward, private form typing, draft autosave, submission, sign-in/out, account switching, attachment/QR interactions, and consent rejection/revocation. Test both public-anonymity and authenticated paths and all administrative branches. Use synthetic canary values only; assert zero vendor requests from the application and no private values or identifying metadata in third-party marketing payloads. Test offline, slow network, vendor-blocked and consent-denied cases; reporting and private input must still work normally.
4. Confirm the live deployment (including headers, edge injections, and network traffic) and obtain explicit owner approval before any activation. No hosted migrations or production activation are part of this change.

If isolation cannot be demonstrated, keep PageSense off and consider privacy-preserving first-party aggregate public landing-page measurements instead. Never collect reporting conversion funnels or individual journeys.
