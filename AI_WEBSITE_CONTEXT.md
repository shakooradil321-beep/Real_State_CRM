# AI Website Context: DealFlow

Codebase inspected on April 6, 2026.

## Why this file exists

This file explains the website in plain English so:

- a new AI can understand the project without reading the whole codebase first
- a non-technical person can understand what has already been built
- the project can be shown as a "vibe coding" example where useful software was created without needing deep coding knowledge

## One sentence summary

DealFlow is a mobile-first real estate CRM for Karachi agents that helps them track leads, schedule follow-ups, move deals through a pipeline, and record closed business.

## Simple explanation for non-coders

This website works like a digital deal board for a real estate agent.

Each client is stored as a deal card. The agent can:

- add a new client
- save the client's phone number, budget, area, property type, notes, and next follow-up date
- move the client through stages like New Lead, Visit Scheduled, Negotiation, and Closed
- quickly call or message the client on WhatsApp
- see which clients need follow-up today or are overdue
- review all closed deals in one place

In simple business terms, this is a lightweight sales pipeline tool made specifically for Karachi real estate work.

## What problem the website solves

Real estate agents often lose track of leads because information lives in WhatsApp chats, call logs, notebooks, or memory. This website centralizes the work so one person can manage their pipeline in one place.

## Current product scope

The current app is for individual agents, not large teams.

It focuses on:

- lead tracking
- follow-up reminders
- pipeline movement
- closed-deal history
- basic contact actions

It does not currently include advanced enterprise CRM features like team roles, commissions, dashboards for multiple users, property inventory management, or AI assistants inside the product.

## Current pages and user flow

### 1. Login / account page

Route: `/login`

What it does:

- lets a user sign in with email and password
- lets a new user create an account
- validates email format and password length
- shows friendly auth error messages
- redirects signed-in users to the pipeline

Important detail:

- account auth is handled by Supabase Auth

### 2. Pipeline page

Route: `/pipeline`

This is the main working screen.

What it does:

- shows high-level stats at the top
- shows 4 pipeline columns: `new_lead`, `visit`, `negotiation`, and `closed`
- displays each deal as a draggable card
- allows drag and drop between columns
- allows reordering inside the same column
- lets the user open full deal details
- lets the user call or WhatsApp directly from the card
- lets the user edit or delete a deal

### 3. Follow-ups page

Route: `/followups`

What it does:

- groups follow-ups into overdue, today, and next 7 days
- helps the user focus on urgent client communication
- allows quick phone and WhatsApp actions
- lets the user open deal details from the list

### 4. Closed deals page

Route: `/closed`

What it does:

- shows all deals in the `closed` stage
- groups closed deals by month
- shows total number of closed deals in the filtered result
- shows total value of filtered closed deals
- lets the user search closed deals by client name or area
- lets the user open a read-only detail view

### 5. Root and protection behavior

Route: `/`

What it does:

- redirects to `/pipeline` if the user is signed in
- redirects to `/login` if the user is not signed in

Protected routes:

- `/pipeline`
- `/followups`
- `/closed`

If the user is not logged in, they are redirected to the login page.

## Current deal stages

The app currently uses these pipeline stages:

- `new_lead` = fresh inquiry or new client
- `visit` = visit scheduled
- `negotiation` = active negotiation
- `closed` = deal completed

These stages are hard-coded in both the frontend types and the database check constraint.

## What data each deal stores

Each deal record contains:

- `id`
- `user_id`
- `client_name`
- `phone`
- `budget`
- `area`
- `property_type`
- `stage`
- `notes`
- `followup_date`
- `sort_order`
- `created_at`
- `updated_at`
- `closed_at`

## Fields the user can edit in the UI

The deal form currently asks for:

- client name
- phone number
- budget in PKR
- area
- property type
- follow-up date
- notes

When editing an existing deal, the user can also change:

- stage

## Business rules already in the app

- New deals are always created in the `new_lead` stage.
- Phone numbers are validated as Pakistani mobile numbers.
- Budget must be a positive number.
- Area is required.
- Property type must be one of: House, Apartment, Plot, Commercial, or Office.
- Follow-up date is optional.
- Notes are optional.
- When a deal moves to `closed`, the database sets `closed_at`.
- When a deal leaves `closed`, `closed_at` is cleared.
- Each user can only access their own deals.

## Smart behavior already built

These are the current "intelligent" behaviors already in the code:

- drag and drop pipeline movement
- drag and drop sorting within a stage
- optimistic UI updates so the app feels fast before the database responds
- live real-time updates through Supabase Realtime
- follow-up grouping into overdue, today, and upcoming
- overdue badge and due-date status formatting
- monthly closed-deal grouping
- search on closed deals
- automatic `updated_at` handling in the database
- undo delete for 5 seconds
- connection lost warning banner
- mobile-specific add/edit sheet UI
- quick stage change from the detail panel

## Current user actions available in the website

The user can currently:

- create an account
- sign in
- sign out
- add a deal
- edit a deal
- delete a deal
- undo a deleted deal for 5 seconds
- move a deal across stages
- reorder deals inside a stage
- open detailed deal information
- change a deal's stage from the detail sheet
- call a lead
- open WhatsApp with a prefilled follow-up message
- review follow-ups
- search closed deals
- see monthly stats

## Follow-up logic

The app calculates follow-up urgency from `followup_date`.

It treats deals like this:

- overdue if the date is before today
- today if the date is today
- upcoming if the date is in the future

The follow-ups page only shows "Next 7 days" for upcoming items.

The stat card "Follow-ups Due" counts overdue and today items.

## Stats shown on the pipeline page

The top summary currently shows:

- Active Deals
- Follow-ups Due
- In Negotiation
- Closed This Month

## Karachi-specific behavior

This project is localized around Karachi real estate work.

Examples:

- prefilled area suggestions include DHA phases, Bahria Town, Clifton, PECHS, Gulshan-e-Iqbal, and other Karachi locations
- budget formatting uses Pakistani real estate style like Lakh and Crore
- phone validation assumes Pakistani mobile numbers
- WhatsApp link generation uses Pakistan country code `92`

## Contact actions

The app includes two fast contact actions on deal cards and follow-up items:

- phone call using a `tel:` link
- WhatsApp using a prefilled message

The WhatsApp message currently follows this pattern:

"Hi [client name], following up regarding the [property type] in [area]."

## Authentication and security

Auth is handled by Supabase.

Current security setup:

- email/password authentication
- session persistence in the browser
- row level security enabled on the `deals` table
- select/insert/update/delete policies restricted to the authenticated user's own records

This means one user should not be able to see another user's deals.

## Database and backend architecture

This project does not use a custom backend server.

Instead, the frontend talks directly to Supabase for:

- authentication
- database reads and writes
- realtime subscriptions

Database table currently used:

- `public.deals`

Database automation currently used:

- trigger to update `updated_at`
- trigger to manage `closed_at`
- publication setup for realtime updates

## Frontend stack

The app is built with:

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand for client-side state
- Supabase JavaScript client
- React Router for page routing
- React Hook Form for forms
- Zod for validation
- dnd-kit for drag and drop
- date-fns for date logic
- react-hot-toast for notifications
- Radix UI based UI primitives
- Lucide icons

## UI and layout behavior

The UI is mobile-first.

Important layout choices:

- sticky top bar
- bottom navigation on mobile only
- floating add button
- modal dialog on desktop for add/edit
- bottom sheet on mobile for add/edit
- right-side detail sheet for deal details

## Visual design summary

The current design is clean and lightweight.

Main design traits:

- white cards on a light slate background
- green primary brand color
- color-coded stages
- rounded cards and panels
- small dashboard cards for top-level metrics
- simple CRM style rather than flashy marketing style

## State management summary

There are two main stores:

- `authStore`
- `dealsStore`

`authStore` is responsible for:

- reading the current session
- reacting to auth changes
- sign in
- sign up
- sign out

`dealsStore` is responsible for:

- fetching deals
- adding deals
- updating deals
- deleting deals
- restoring deleted deals
- moving and reordering deals
- computing stats
- computing follow-up lists
- subscribing to realtime updates

## Key technical files

If another AI needs to work on this project, these are the most important files to read first:

- `package.json` for scripts and dependencies
- `src/App.tsx` for app startup behavior
- `src/router/index.tsx` for routes and route protection
- `src/store/authStore.ts` for authentication logic
- `src/store/dealsStore.ts` for business logic and data flow
- `src/types/index.ts` for important types and stage definitions
- `src/pages/PipelinePage.tsx` for the main work screen
- `src/components/pipeline/PipelineBoard.tsx` for drag and drop logic
- `src/components/deals/DealFormFields.tsx` for form structure and validation
- `src/components/deals/DealDetailSheet.tsx` for the main detail experience
- `supabase/migrations/001_initial_schema.sql` for the database schema

## Environment variables required

The app expects these environment variables in `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

If these are missing, the app shows a configuration error screen instead of the main product.

## Scripts available

From `package.json`, the current scripts are:

- `npm run dev` = start local development server
- `npm run build` = production build
- `npm run preview` = preview the production build locally
- `npm run lint` = run ESLint

## Important implementation details another AI should know

- The project uses the `@` alias for imports from `src`.
- Deals are user-specific and filtered by `user_id`.
- Drag-and-drop ordering depends on `sort_order`.
- The current closed-deal view is read-only.
- New deals are inserted with optimistic UI behavior before the database confirms.
- Delete uses an undo pattern by reinserting the old deal if the user clicks Undo.
- The app subscribes to realtime changes once the user is authenticated.

## Known limitations or things not yet built

I did not find code for these features in the current project:

- multi-user team collaboration inside one shared workspace
- admin dashboard
- commission tracking
- task assignments
- property listing or inventory management
- advanced analytics charts
- AI chat, AI lead scoring, or AI recommendations inside the product
- SMS integration
- email campaigns
- calendar sync
- file uploads
- lead source tracking
- notes history or activity history beyond timestamps
- export to Excel or PDF

## Small issues worth knowing

While inspecting the code, I noticed a few minor quality details:

- some text strings appear to have encoding artifacts in the UI
- one page file appears to contain a BOM/encoding artifact at the top

These are small cleanup items, not major architecture problems.

## Best short explanation to show someone else

If you want to explain the project quickly, this is a good plain-English version:

"This is a simple real estate CRM for Karachi agents. It lets an agent save leads, track follow-ups, move each client through a deal pipeline, contact them by phone or WhatsApp, and review closed deals. It is mobile-friendly and uses Supabase for login, storage, and live updates."

## Best explanation for another AI

If you want to paste a short context block into another AI, use this:

"You are working on DealFlow, a mobile-first Karachi real estate CRM built with React, TypeScript, Vite, Tailwind, Zustand, and Supabase. The app supports email/password auth, a 4-stage deal pipeline (`new_lead`, `visit`, `negotiation`, `closed`), drag-and-drop deal movement, follow-up tracking, closed-deal history, and direct phone/WhatsApp contact actions. The main business object is a `deal` with client name, phone, budget, area, property type, stage, notes, and follow-up date. Data is stored in Supabase with row level security per user and realtime subscriptions enabled."

## Why this is a good vibe coding demo

This project is a strong example of vibe coding because:

- the business value is easy to understand
- the app is visually complete enough to demo
- it solves a real workflow problem
- it already includes auth, database, realtime updates, forms, and drag and drop
- a non-coder can describe what they want in business language and still end up with a usable web app

## Suggested next upgrades

If the goal is to make the app feel more complete for demos, strong next features would be:

- lead source tracking
- reminders and notifications
- team sharing
- commission tracking
- dashboard charts
- better search and filters
- notes timeline
- property inventory linking
- AI-generated follow-up suggestions
