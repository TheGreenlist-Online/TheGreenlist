# Quick Reference Guide

## Common Commands

### Development

```bash
npm run dev
npm run build
npm start
npm run lint
```

### DNS Management

```bash
npm run dns:list
npm run dns:setup-vercel
npm run dns:setup-clerk
npm run dns:setup-all
```

## Environment Setup

```bash
git clone https://github.com/TheGreenlist-Online/TheGreenlist.git
cd TheGreenlist
npm ci
cp .env.example .env.local
```

Before starting the app, follow the [Supabase setup guide](docs/supabase-setup.md) to configure an isolated non-production project, verify its project identity, and complete the reviewed schema and access checks in that same project. The example file contains production URLs and placeholder values; do not run it unchanged. Keep `COA_INTAKE_ENABLED=false` and omit privileged keys unless a specific staging-only test requires them.

Only after the setup checks pass:

```bash
npm run dev
```

## Production URLs

- Development: `http://localhost:3000`
- Primary production: `https://thegreenlist.online`
- Secondary production: `https://greenlist.online`
- Vercel Dashboard: `https://vercel.com/dashboard`
- Porkbun: `https://porkbun.com`
- Supabase: `https://app.supabase.com`

## Local environment variables

Use real browser-safe credentials from your isolated non-production project (placeholders below must be replaced before launch):

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<non-production-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<non-production-publishable-key>
COA_INTAKE_ENABLED=false
```

Use `NEXT_PUBLIC_SUPABASE_ANON_KEY` only as a legacy fallback. No production keys, privileged credentials or direct database URL are required for ordinary local browsing. Never commit `.env.local`.

## Auth and Supabase Redirects

Allow these URLs where applicable:

```text
https://thegreenlist.online
https://greenlist.online
https://thegreenlist.online/auth/callback
https://greenlist.online/auth/callback
http://localhost:3000
http://localhost:3000/auth/callback
```

## Public Routes

- `GET /` - Homepage
- `GET /forums` - Forums hub
- `GET /businesses` - Business transparency directory concept
- `GET /news` - News hub
- `GET /reports` - Reports hub
- `GET /report` - Report issue/intake page
- `GET /api-docs` - API docs placeholder
- `GET /contact` - Contact page
- `GET /legal` - Legal hub
- `GET /auth/signin` - Sign in page
- `GET /auth/signup` - Sign up page

## Scope Guardrails

The Green List is for cannabis transparency, accountability, education, reporting, news, forums, and community trust only.

Do not add cannabis sales, ordering, delivery, checkout, payment processing, inventory, or dispensary transaction features.

## Support Resources

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Full deployment instructions
- [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Pre-launch checklist
- [AGENTS.md](./AGENTS.md) - Architecture and coding standards
- [README.md](./README.md) - Project overview

Last updated: June 2026
Platform version: 1.0.0
