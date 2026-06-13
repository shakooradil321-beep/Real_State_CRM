# DealFlow Stack Connections And Deployment

## System Map

- VS Code + repository files are the source of truth for application code.
- Supabase is the source of truth for database, auth, storage, and backend state.
- GitHub is the source of truth for version history and collaboration.
- Vercel is the source of truth for production hosting.

## Current Application Shape

- Frontend: Vite + React + TypeScript
- Backend integration: `src/lib/supabase.ts`
- Schema history: `supabase/migrations/*.sql`
- Required frontend environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## Connection Plan

### VS Code and Local Development

- Use `.env.local` for local frontend environment variables.
- Keep `.env.example` as the template for local setup.
- Do not commit live secrets.

### Supabase

- Keep one production Supabase project for now.
- Start every schema change as a SQL file in `supabase/migrations`.
- Review migration SQL before applying it to production.
- Use the publishable anon key in the frontend only.

### GitHub

- Store the project in a single repository.
- Use `main` as the production branch.
- Keep checked-in migration files aligned with released app behavior.

### Vercel

- Connect one Vercel project to the GitHub repository.
- Configure production deployment from `main`.
- Set Vercel environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Do not add Supabase service-role secrets to Vercel client env vars.
- Use `vercel.json` so BrowserRouter routes resolve to `index.html`.
- In Supabase Auth -> URL Configuration, set:
  - Site URL to the production Vercel domain
  - Redirect URLs for `http://localhost:5173/**`
  - Redirect URLs for the production domain
  - Redirect URLs for Vercel preview domains if previews are used
- The frontend signup flow sends `emailRedirectTo` based on the current browser origin, so the Supabase allow-list must include both local and deployed origins.

## AI Assistant Responsibilities

### Gemini CLI

- May use live Supabase MCP access.
- Use for backend inspection, logs, SQL review, and migration planning.

### Claude

- Use for TypeScript, UI, and code suggestions from pasted files or shared context.
- Do not treat Claude as a live infrastructure operator in this setup.

### Codex

- Use for planning, implementation strategy, repo reasoning, and code review.

### DeepSeek

- Use for debugging from copied logs, stack traces, and isolated problem snippets.

## Safe Operating Rules

- Only one assistant should have live backend authority at a time.
- For this setup, Gemini CLI is that assistant.
- Production-impacting SQL should be reviewed from the checked-in migration file before apply.
- Frontend code must never contain service-role secrets.

## Production Release Flow

1. Make and review code changes locally.
2. Review any SQL changes in `supabase/migrations`.
3. Apply the required migration to the production Supabase project.
4. Verify Vercel production env vars.
5. Run:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

6. Push to `main`.
7. Let Vercel build and deploy production.
8. Verify login and one core CRM read/write flow in production.

## Deployment Verification

- The app loads on the deployed Vercel URL.
- Direct navigation to a nested route works because of the Vercel rewrite.
- Supabase auth works in production.
- At least one real CRM record can be created or updated successfully.
