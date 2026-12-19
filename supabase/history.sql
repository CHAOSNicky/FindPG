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
