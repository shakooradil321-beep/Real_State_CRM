# DealFlow - Karachi Real Estate Pipeline Tracker

A mobile-first deal pipeline tracker for real estate agents.

## Architecture

- Frontend: Vite + React + TypeScript
- Backend: Supabase
- Deployment: Vercel production project
- Schema source: `supabase/migrations/*.sql`
- Frontend Supabase client: `src/lib/supabase.ts`

## Quick Start

### 1. Clone the repo
```bash
git clone [repo-url]
cd dealflow
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Supabase

1. Go to https://supabase.com and create a free account
2. Create a new project
3. Review `supabase/migrations/001_initial_schema.sql`
4. Apply the migration in Supabase SQL Editor or through your approved migration workflow
5. Go to Settings -> API and copy:
   - Project URL
   - anon/public key

### 4. Configure environment variables

Create a local environment file from the template:

```bash
cp .env.example .env.local
```

Edit `.env.local` and paste your Supabase values:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 5. Run the app
```bash
npm run dev
```

Open http://localhost:5173

### 6. Create your account
Register with your email and password on the login screen.

## Deployment Workflow

DealFlow uses a single-production workflow:

- GitHub is the source of truth for code history
- Vercel deploys production from the `main` branch
- Supabase remains the external backend for auth, data, and storage
- Vercel should only receive publishable frontend env vars

Production environment variables in Vercel:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Do not put Supabase service-role secrets in the frontend or Vercel client env vars.

Supabase Auth URL configuration also needs to match production:

```text
Site URL: https://your-production-domain.vercel.app
Redirect URLs:
- http://localhost:5173/**
- https://your-production-domain.vercel.app/**
- https://*-your-vercel-team-or-account-slug.vercel.app/**
```

This matters for email confirmation links. If Supabase still points to `localhost`, test-account signup links can open `localhost` and fail with `ERR_CONNECTION_REFUSED`.

## Migration Workflow

- Every schema change starts as a reviewed SQL file in `supabase/migrations`
- Apply production schema changes only after reviewing the SQL file
- Keep app code and database changes in sync

If you use Gemini CLI with Supabase MCP, use it for backend inspection, SQL review, logs, and migration planning. Treat the checked-in SQL files as the source of truth for schema history.

## AI Tooling Rules

- Gemini CLI: live Supabase work only
- Claude: TypeScript and UI help from pasted files or repo context
- Codex: planning, implementation strategy, and repo reasoning
- DeepSeek: debugging from copied logs, errors, and isolated snippets

Only one assistant should have live backend authority at a time. In this setup, that assistant is Gemini CLI.

## Release Checklist

Before pushing a production release:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm audit --omit=dev --audit-level=high
```

Then confirm:

- reviewed SQL changes from `supabase/migrations`
- applied required Supabase migration
- verified Vercel production env vars
- pushed the release to `main`

## Controlled Launch

For the first paid pilot, use the 14-day free trial and PKR 1,499/month Solo offer.

- Launch playbook: `docs/CONTROLLED_LAUNCH_PLAYBOOK.md`
- First-client tracker: `docs/first_clients_tracker.csv`
- Public legal pages: `/terms` and `/privacy`
- Connection and deployment guide: `docs/STACK_CONNECTIONS_AND_DEPLOYMENT.md`
