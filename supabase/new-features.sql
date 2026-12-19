-- FindPG: everything added on 19 December 2026, in one file.
-- Run this once in Supabase > SQL Editor. Safe to run more than once.
-- It is the same as waitlist.sql, then details.sql, then history.sql.

-- ===== waitlist.sql =====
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

-- ===== details.sql =====
-- FindPG listing details, listing reports and search counts.
-- Run this once in Supabase > SQL Editor. Safe to run more than once.

-- Extra listing details (meals, curfew, notice period, lock-in, visitor rules)
-- and the admin's "owner confirmed" mark, kept together so new fields need no new columns.
alter table public.pgs add column if not exists details jsonb not null default '{}'::jsonb;

-- "Report this listing" from the public PG page.
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  pg_id       uuid not null references public.pgs(id) on delete cascade,
  reason      text not null,
  note        text not null default '',
  ip_hash     text not null default '',
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists reports_pg_idx on public.reports (pg_id, created_at desc);
grant all on public.reports to service_role;
revoke all on public.reports from anon, authenticated;
alter table public.reports enable row level security;

-- What people search for: one row per area (or place, or typed search) per day, with a count
-- and how many of those searches found no free bed. No names, numbers or addresses.
create table if not exists public.search_counts (
  day         date not null,
  area        text not null default '',
  place       text not null default '',
  query       text not null default '',
  searches    integer not null default 0,
  empty       integer not null default 0,
  primary key (day, area, place, query)
);
grant all on public.search_counts to service_role;
revoke all on public.search_counts from anon, authenticated;
alter table public.search_counts enable row level security;

create or replace function public.count_search(p_day date, p_area text, p_place text, p_query text, p_empty boolean)
returns void language sql security definer set search_path = public as $$
  insert into public.search_counts (day, area, place, query, searches, empty)
  values (p_day, p_area, p_place, p_query, 1, case when p_empty then 1 else 0 end)
  on conflict (day, area, place, query) do update
    set searches = search_counts.searches + 1,
        empty = search_counts.empty + excluded.empty;
$$;
revoke all on function public.count_search(date, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.count_search(date, text, text, text, boolean) to service_role;

-- ===== history.sql =====
-- FindPG: bed update history for owners, and budget and sharing on waitlist requests.
-- Run this once in Supabase > SQL Editor, after waitlist.sql. Safe to run more than once.
create table if not exists public.bed_updates (
  id          bigserial primary key,
  pg_id       uuid not null references public.pgs(id) on delete cascade,
  kind        text not null,            -- 'change', 'same', 'full', 'quick', 'edit'
  beds_free   integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists bed_updates_pg_idx on public.bed_updates (pg_id, created_at desc);
grant all on public.bed_updates to service_role;
grant usage, select on sequence public.bed_updates_id_seq to service_role;
revoke all on public.bed_updates from anon, authenticated;
alter table public.bed_updates enable row level security;

alter table public.waitlist add column if not exists max_rent integer;
alter table public.waitlist add column if not exists sharing text not null default '';
