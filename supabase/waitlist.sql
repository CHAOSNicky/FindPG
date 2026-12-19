-- FindPG waitlist: people who want a message when a bed opens in an area.
-- Run this once in Supabase > SQL Editor. Safe to run more than once.
create table if not exists public.waitlist (
  id           uuid primary key default gen_random_uuid(),
  phone        text not null,
  area         text not null,             -- main area, e.g. 'Koramangala'
  place        text not null default '',  -- a place inside it, or '' for anywhere in the area
  created_at   timestamptz not null default now(),
  notified_at  timestamptz,               -- set from the admin page once you've messaged them
  unique (phone, area, place)
);
create index if not exists waitlist_area_idx on public.waitlist (area, created_at desc);
grant all on public.waitlist to service_role;
revoke all on public.waitlist from anon, authenticated;
alter table public.waitlist enable row level security;
