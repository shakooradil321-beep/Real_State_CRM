# DealFlow Gemini Guardrails

## Role

Gemini CLI is the only assistant in this project that may use live Supabase access through MCP.

## Allowed Live Tasks

- inspect Supabase project details
- review tables, branches, storage, and logs
- explain or review SQL migrations
- help plan backend logic tied to Supabase

## Rules

- treat `supabase/migrations/*.sql` as the schema source of truth
- review migration files before applying them
- do not introduce frontend secrets
- do not use service-role keys in browser code
- prefer explaining changes before applying production-impacting SQL

## Environment Ownership

- local development values live in `.env.local`
- production frontend values live in Vercel environment variables
- Supabase project configuration stays in Supabase

## Deployment Context

- production deploys from the `main` branch
- Vercel builds with `npm run build`
- the app is a Vite SPA and relies on Vercel rewrite support
