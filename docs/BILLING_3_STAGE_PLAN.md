# DealFlow Billing Roadmap (3 Stages)

This document captures the agreed plan for adding subscription + payments in **three stages**, starting with a minimal manual approach for **3–4 users**, then evolving to automated trial enforcement, and finally integrating NayaPay/Arc for automated payments in Pakistan (Karachi-friendly).

## Decisions Locked (So Far)

- Subscription unit: **Per agent (per Supabase `auth.users` user)**
- Enforcement: **Hard block via Supabase RLS** (not UI-only)
- Grace period: **3 days**
- Stage 2/3 server location: **Supabase Edge Functions**
- Stage 1 ops: **Supabase Table Editor** (manual)
- Trial start (Stage 2): **At first successful sign-in** (works for email+password + future Google OAuth)

> Open decision to confirm before implementation: for “monthly”, use `interval '1 month'` vs a fixed `30 days`.

---

## Stage 1 — Fully Manual for 3–4 Users (Secure Hard-Block)

**Goal:** Minimal system to manually enable/disable access per user, while still enforcing security via RLS.

### Backend / Database

- Create a table `public.user_access`:
  - `user_id uuid primary key references auth.users(id) on delete cascade`
  - `is_active boolean not null default true`
  - `created_at timestamptz not null default now()`
  - `updated_at timestamptz not null default now()` (optional) + updated-at trigger (optional)
- Add a trigger on `auth.users` insert to automatically create a `user_access` row for new users.

### RLS Enforcement (Hard Block)

- Update `public.deals` RLS policies to require:
  - `auth.uid() = user_id`
  - AND `public.user_access.is_active = true` for the current user.

### Frontend

- Minimal handling is acceptable:
  - If a logged-in user hits an RLS denial, show an “Access disabled — contact admin” screen with a good UI that includes:
    - A WhatsApp button that redirects to chat with `+923343124115` (link/redirect only; no automation).
    - Contact details: WhatsApp `+923343124115` and phone `03343124115`.
  - (Optional) fetch `user_access` to proactively show the disabled screen.

### Operations

- Supabase Dashboard → `user_access`:
  - Flip `is_active` true/false to enable/disable users.

---

## Stage 2 — Automated Trial + Automated Blocking (Trial Starts at First Sign-In)

**Goal:** Eliminate manual blocking. Trial starts only when the user can actually use the app, and access is blocked automatically after trial/grace or when paid-through is overdue.

### Backend / Database

- Create `public.billing_subscriptions` (1 row per user):
  - `user_id uuid primary key references auth.users(id) on delete cascade`
  - `trial_starts_at timestamptz null`
  - `trial_ends_at timestamptz null`
  - `paid_through timestamptz null` (manual renewals continue here in Stage 2)
  - `created_at timestamptz not null default now()`
  - `updated_at timestamptz not null default now()` + updated-at trigger
- Add a trigger on `auth.users` insert to create the `billing_subscriptions` row (trial fields remain `NULL` until the first sign-in).

### Trial Start (First Successful Sign-In)

- Add an RPC function `public.start_my_trial_if_needed()`:
  - Uses `auth.uid()` (no `user_id` parameter required).
  - If `trial_starts_at` is `NULL`:
    - Set `trial_starts_at = now()`
    - Set `trial_ends_at = now() + interval '14 days'`
  - Must be **idempotent** (safe to call repeatedly).
- Frontend calls `start_my_trial_if_needed()` once after a valid session exists (after sign-in / on app boot with an active session).
- This works for both:
  - **Email+password** (current system)
  - **Google OAuth** (future) because both create sessions (no reliance on email confirmation click).

### Access Rule

- Add `public.has_billing_access(p_user_id uuid) returns boolean`:
  - Compute `access_until = greatest(coalesce(trial_ends_at, '-infinity'), coalesce(paid_through, '-infinity'))`
  - Allow if `now() <= access_until + interval '3 days'`

### RLS Enforcement (Hard Block)

- Update `public.deals` RLS policies to require:
  - `auth.uid() = user_id`
  - AND `public.has_billing_access(auth.uid())`

### Frontend

- Add a `PaywallPage` shown when billing is inactive:
  - Explains that trial ended / payment is due
  - Shows PKR 1,499/month details
  - Manual payment instructions (until Stage 3)
  - A user-visible payment reference (e.g., short form of `user_id`) for matching payments
- Manual renewals continue:
  - You update `billing_subscriptions.paid_through` in Supabase and access is restored immediately.

### Migration Notes (Stage 1 → Stage 2)

- Keep `user_access` temporarily if needed, but stage 2 should become the source of truth for access.
- For existing users, backfill `billing_subscriptions` rows and let trial start when they next sign in (or set trial fields manually for early pilot users if desired).

---

## Stage 3 — Automated Payments (NayaPay/Arc) + Auto-Renew

**Goal:** Users pay through NayaPay/Arc and access is extended automatically via webhooks.

### Backend / Data (Recommended)

- Create `public.billing_payments` for an immutable audit trail:
  - `id uuid primary key default uuid_generate_v4()`
  - `user_id uuid references auth.users(id) on delete cascade`
  - `provider text not null` (e.g., `nayapay`)
  - `provider_ref text not null` (transaction/event id)
  - `amount_pkr int null`
  - `paid_at timestamptz null`
  - `raw jsonb null`
  - `created_at timestamptz not null default now()`
- Add a unique constraint for idempotency:
  - Unique `(provider, provider_ref)` (or provider event id).

### Supabase Edge Functions

- `nayapay-webhook` (POST):
  - Verify webhook authenticity (signature/secret header per provider spec).
  - Parse “payment success” events.
  - Idempotently record payment in `billing_payments`.
  - Extend `billing_subscriptions.paid_through`:
    - Extend from `max(now(), paid_through)` to avoid losing remaining time.
    - Add plan duration (confirm policy: `interval '1 month'` vs `30 days`).

### Frontend

- Paywall adds “Pay now”:
  - (If provider supports it) generate/open a hosted payment/invoice link.
- After payment:
  - Webhook updates `paid_through`.
  - User regains access automatically on next refresh / subscription re-fetch.

---

## Acceptance Checks (All Stages)

- Stage 1:
  - Flipping `user_access.is_active` immediately blocks/unblocks `deals` via RLS.
- Stage 2:
  - First successful sign-in starts trial exactly once.
  - After trial + grace without payment, `deals` queries fail via RLS and Paywall is shown.
  - Setting `paid_through` restores access immediately.
- Stage 3:
  - Webhook payment success extends `paid_through`.
  - Duplicate webhook events do not extend twice (idempotent).

