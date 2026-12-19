-- FindPG visitor counts. Run this once in Supabase > SQL Editor. Safe to run more than once.
-- One row per visitor per day ('d:2026-12-19') and per month ('m:2026-12').
-- `visitor` is a keyed one-way code of IP + browser that changes every period,
-- so it can't follow anyone from one day or month to the next.
create table if not exists public.site_visits (
  period      text not null,
  visitor     text not null,
  created_at  timestamptz not null default now(),
  primary key (period, visitor)
);
grant all on public.site_visits to service_role;
revoke all on public.site_visits from anon, authenticated;
alter table public.site_visits enable row level security;
