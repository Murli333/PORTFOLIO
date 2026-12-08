-- Portfolio Database Schema (PostgreSQL / Supabase)
-- Run this in your Supabase SQL Editor to enable live visit tracking,
-- per-project case-study analytics, and "Let's Connect" submissions.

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

-- 2. Project Case-Study View Analytics
create table if not exists public.portfolio_project_views (
  project_id text primary key,
  view_count bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_project_views enable row level security;

drop policy if exists "Allow public read of project views" on public.portfolio_project_views;
create policy "Allow public read of project views"
  on public.portfolio_project_views
  for select
  to anon, authenticated
  using (true);

create or replace function public.increment_project_view(target_project_id text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_id text := trim(target_project_id);
  new_count bigint;
begin
  if clean_id is null or char_length(clean_id) = 0 or char_length(clean_id) > 64 then
    raise exception 'Invalid project id';
  end if;

  insert into public.portfolio_project_views (project_id, view_count, updated_at)
  values (clean_id, 1, now())
  on conflict (project_id) do update
    set view_count = public.portfolio_project_views.view_count + 1,
        updated_at = now()
  returning view_count into new_count;

  return new_count;
end;
$$;

grant execute on function public.increment_project_view(text) to anon, authenticated;

-- 3. "Let's Connect" Contact Messages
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
