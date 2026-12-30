# Deployment Guide

This guide covers deploying The Green List to production.

Primary domain: `https://greenlist.online`
Secondary domain: `https://thegreenlist.online`

## Vercel Deployment

### Prerequisites
- Vercel account
- Porkbun access for `greenlist.online` and `thegreenlist.online`
- Supabase/PostgreSQL project set up
- Production environment variables ready

### Steps

1. **Connect Repository**
   - Import the GitHub repository to Vercel
   - Configure the project as a Next.js app

2. **Environment Variables**
   - Use the [production configuration](../DEPLOYMENT.md#step-1-configure-environment-variables) only in Production
   - Use Vercel environment variables for sensitive data
   - Set `NEXT_PUBLIC_SITE_URL=https://greenlist.online`

3. **Database**
   - Use Supabase/PostgreSQL
   - Obtain separate owner authorization. Apply only reviewed Supabase SQL migrations confirmed to be missing, then rerun the rollback smoke checks before deploying to Vercel. See the [production release plan](release-next-steps-2026-10-19.md#ordered-execution-plan).

4. **Domain Configuration**
   - Add `greenlist.online` as the primary production domain in Vercel
   - Add `thegreenlist.online` as the secondary/backup domain
   - Configure Porkbun DNS records as described in `docs/dns-setup.md`

5. **SSL & Security**
   - Vercel provides automatic SSL
   - Configure CSP and other security headers before production launch

## Docker Deployment

### Using Docker Compose

```bash
# Clone repository
git clone https://github.com/TheGreenlist-Online/TheGreenlist.git
cd TheGreenlist

# Copy environment file
cp .env.example .env.local

# Start services
docker-compose -f docker/docker-compose.yml up -d
```

### Manual Docker Build

```bash
docker build -t thegreenlist .
docker run -p 3000:3000 --env-file .env.local thegreenlist
```

## Environment Variables Checklist

### Required
Follow [production configuration](../DEPLOYMENT.md#step-1-configure-environment-variables).

### Optional
- [ ] `AI_GATEWAY_API_KEY` (Vercel AI Gateway; `OPENAI_API_KEY` is only a direct-provider fallback)
- [ ] `RESEND_API_KEY` or `SENDGRID_API_KEY`
- [ ] `REDIS_URL`

## Auth and Supabase Redirects

Allow these URLs in auth provider and Supabase redirect settings where applicable:

```text
https://greenlist.online
https://thegreenlist.online
https://greenlist.online/auth/callback
https://thegreenlist.online/auth/callback
```

Only include callback paths that are actually used by the app.

## Post-Deployment Tasks

1. **Verify Database Migration**: confirm the reviewed migrations from the Database step were applied before deployment. Do not reapply them here.

2. **Test Functionality**
   - User registration/login
   - Forum navigation
   - Report pages
   - News pages
   - Public legal/support pages

3. **Monitoring Setup**
   - Configure Vercel Analytics
   - Set up error tracking such as Sentry
   - Monitor database performance

4. **Backup Configuration**
   - Set up automated database backups
   - Configure backup retention

## Scope Guardrails

The Green List is not a cannabis marketplace. Production deployments must not add cannabis sales, ordering, delivery, checkout, payment processing, inventory, or dispensary transaction features.
