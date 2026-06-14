-- ============================================================
-- DealFlow - Billing Schema (Stage 1)
-- Manual Pilot & Secure RLS Hard-Block
-- ============================================================

-- Create user_access table
create table if not exists public.user_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS on user_access
alter table public.user_access enable row level security;

-- Policy to allow users to read their own access status
drop policy if exists "Users can view own access status" on public.user_access;
create policy "Users can view own access status"
  on public.user_access for select
  using (auth.uid() = user_id);

-- Create handle_new_user_access function
create or replace function public.handle_new_user_access()
returns trigger as $$
begin
  insert into public.user_access (user_id, is_active)
  values (new.id, true)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically create user_access record
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user_access();

-- Trigger to update updated_at on user_access
drop trigger if exists user_access_updated_at on public.user_access;
create trigger user_access_updated_at
  before update on public.user_access
  for each row execute function public.handle_updated_at();

-- Security helper to check if a user is active
create or replace function public.is_user_active(p_user_id uuid)
returns boolean as $$
  select coalesce(
    (select is_active from public.user_access where user_id = p_user_id),
    true
  );
$$ language sql security definer;

-- Update deals RLS policies to require active status
drop policy if exists "Users can view own deals" on public.deals;
create policy "Users can view own deals"
  on public.deals for select
  using (auth.uid() = user_id and public.is_user_active(auth.uid()));

drop policy if exists "Users can insert own deals" on public.deals;
create policy "Users can insert own deals"
  on public.deals for insert
  with check (auth.uid() = user_id and public.is_user_active(auth.uid()));

drop policy if exists "Users can update own deals" on public.deals;
create policy "Users can update own deals"
  on public.deals for update
  using (auth.uid() = user_id and public.is_user_active(auth.uid()))
  with check (auth.uid() = user_id and public.is_user_active(auth.uid()));

drop policy if exists "Users can delete own deals" on public.deals;
create policy "Users can delete own deals"
  on public.deals for delete
  using (auth.uid() = user_id and public.is_user_active(auth.uid()));
