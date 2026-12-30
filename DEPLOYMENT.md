# Deployment Guide for The Green List

This guide walks through deploying the platform to production.

Primary domain: `https://greenlist.online`
Secondary domain: `https://thegreenlist.online`
Registrar: Porkbun
Hosting: Vercel

## Prerequisites

- [ ] Porkbun access for `greenlist.online` and `thegreenlist.online`
- [ ] Vercel account connected to the GitHub repository
- [ ] Supabase/PostgreSQL database
- [ ] Auth provider credentials configured where used
- [ ] Required environment variables ready

## Step 1: Configure Environment Variables

Set production-scoped values in the deployment provider only. Verify the project identity and origin before release. Keep privileged credentials server-only and provision them only for reviewed features.

```env
NEXT_PUBLIC_SITE_URL=https://greenlist.online
NEXT_PUBLIC_APP_URL=https://greenlist.online
NEXT_PUBLIC_SUPABASE_URL=https://<production-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<production-publishable-key>
COA_INTAKE_ENABLED=false
```

## Step 2: Configure Domains

In Vercel:

1. Add `greenlist.online` as the primary production domain
2. Add `thegreenlist.online` as the secondary/backup domain
3. Add `www` variants only if needed
4. Confirm SSL is active for all public domains

In Porkbun, configure DNS according to `docs/dns-setup.md` or Vercel's current dashboard instructions.

## Step 3: Configure Auth and Supabase Redirects

Allow these URLs in auth provider and Supabase redirect settings where applicable:

```text
https://greenlist.online
https://thegreenlist.online
https://greenlist.online/auth/callback
https://thegreenlist.online/auth/callback
```

Only include callback paths that the app actually uses.

## Step 4: Setup Database

Follow the [production release plan](docs/release-next-steps-2026-10-19.md#ordered-execution-plan). Reconcile the live migration ledger, confirm recovery readiness and obtain separate owner authorization before applying any missing SQL. Run rollback smoke checks before deployment. Keep the staging lock in place.

## Step 5: Deploy to Vercel

1. Import the repository in Vercel
2. Set framework to Next.js
3. Use `npm install` as the install command
4. Use `npm run build` as the build command
5. Add all production environment variables
6. Deploy and review build logs

## Step 6: Verify Production

```bash
curl -I https://greenlist.online
curl -I https://thegreenlist.online
curl -I https://greenlist.online/api/health
```

Also verify:

- Homepage loads with The Green List branding
- Sign-in/sign-up routes work
- Forums, news, reports, report, businesses, contact, and legal pages load
- No public page suggests cannabis sales, ordering, delivery, checkout, payments, inventory, or dispensary transactions
- SSL certificates are valid

## Troubleshooting

### DNS Not Resolving

1. Wait for propagation
2. Verify Porkbun DNS records
3. Confirm Vercel domain status
4. Check both primary and secondary domains

### Authentication Not Working

1. Confirm the production Supabase project identity and site origin.
2. Verify provider redirect URLs include the new domains
3. Confirm secrets and OAuth credentials are set in Vercel

### Database Connection Errors

1. Verify the Supabase project URL and matching publishable key
2. Confirm Supabase project status
3. Check Vercel runtime logs

## Scope Guardrails

The Green List is a cannabis transparency, accountability, education, reporting, news, forum, and community trust platform. It is not a cannabis marketplace and must not add cannabis sales, ordering, delivery, checkout, payment processing, inventory, or dispensary transaction features.
