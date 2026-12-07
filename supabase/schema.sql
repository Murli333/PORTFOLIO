-- Portfolio Database Schema (PostgreSQL / Supabase)
-- Run this in your Supabase SQL Editor to enable live visit tracking and "Let's Connect" submissions.

-- 1. Portfolio Visit Metrics
create table if not exists public.portfolio_metrics (
  id text primary key,
  visit_count bigint not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.portfolio_metrics (id, visit_count)
values ('main', 0)
on conflict (id) do nothing;

alter table public.portfolio_metrics enable row level security;

drop policy if exists "Allow public read of portfolio metrics" on public.portfolio_metrics;
create policy "Allow public read of portfolio metrics"
  on public.portfolio_metrics
  for select
  to anon, authenticated
  using (true);

create or replace function public.increment_portfolio_visits()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count bigint;
begin
  insert into public.portfolio_metrics (id, visit_count, updated_at)
  values ('main', 1, now())
  on conflict (id) do update
    set visit_count = public.portfolio_metrics.visit_count + 1,
        updated_at = now()
  returning visit_count into new_count;

  return new_count;
end;
$$;

grant execute on function public.increment_portfolio_visits() to anon, authenticated;

-- 2. "Let's Connect" Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null check (char_length(trim(email)) between 3 and 254),
  message text not null check (char_length(trim(message)) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Allow public contact message inserts" on public.contact_messages;
create policy "Allow public contact message inserts"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);
