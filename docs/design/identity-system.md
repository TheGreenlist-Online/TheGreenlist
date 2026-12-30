# The Green List Identity System 1.0

Approved source: The_Green_List_Brand_Guidelines.pdf (December 2026), and the corresponding official brand identity kit. The archived original master PNG is retained, byte-for-byte, in that kit. Verified SHA-256: `1b4ed98ef68ab8a4519c2eabe264752183c24e2247ec18ce451c4558aeba4bbc`.

Public assets are the kit's unchanged lossless 640 × 320 WebP, 32px crown and 180px crown. Never redraw, recolor, crop, apply effects to, or stretch the logo. Use the crown for compact icons and the full master-derived wordmark with clear space for the shell and primary hero.

- Foundation: deep black #080808; platinum #E8E8E8.
- Primary action: electric green #8FFF00 with dark ink.
- Gold #FFD700: brand framing only, not a verification label.
- Keep Archivo and IBM Plex Mono, the existing two-family neutral UI system.
- The section tint is decorative only. No colour asserts safety, verification, access or permission. The existing status vocabulary and associated tones remain independent.
- All routes inherit SiteFrame and the visual-only BrandContent wrapper. PageIntro and the homepage use the same framed hero; dashboard, authentication and operations keep restrained treatment. Redirects retain their existing target. New routes default to the records treatment; register new section roots in brand-identity.ts.
- Preserve legal content, form labels, keyboard interaction, privacy boundaries, data and access logic. No external image hosts or additional telemetry.
- Maintain NRS confidentiality, COA controls and staging isolation as separate release gates; this change does not establish compliance or readiness. Reconcile the independent COA, legal, privacy (#70) and integration PRs before merging. In particular the root layout still has main's existing telemetry mount; #70 separately removes it. Do not reintroduce it when resolving that integration.

Release checklist: lint, type check, unit suites, build, responsive visual checks on public/auth/authorized staging pages; verify all disclosure and status copy and that COA remains fail-closed. No production deployment is authorized by this draft.

## Integration evidence

Base main: `b943c2459ae17b89e192addbc8dedbd8499c5d23`. Reviewed 66 page files and 13 open PR file lists. Shared-file overlaps (not proof of merge conflict):
- #15: `src/app/page.tsx`
- #29: `src/app/layout.tsx`
- #31: `src/app/globals.css`
- #50: `src/app/globals.css`
- #65: `AGENTS.md`
- #70: `AGENTS.md`, `src/app/layout.tsx`

Local regression tests: 4/4 passed under Node 24.24.0 using the fetched main page sources and proposed shared files and approved binary exports. Full dependency install/build and live browser verification are not established by these tests. Direct checkout was blocked by the environment's TLS trust failure; source inspection used the GitHub connector instead.
