-- FindPG database schema.
-- Run this once in Supabase: SQL Editor > New query > paste all of it > Run.
-- It is safe to run again: it only creates what is missing.
--
-- Security model: the website talks to the database only from the server,
-- with the service_role key. Row Level Security is switched ON for every
-- table with NO policies, so the public "anon" key can read or write nothing.

create extension if not exists pgcrypto;

-- PG managers (owners). They sign up with phone + password.
create table if not exists public.managers (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 2 and 80),
  phone            text not null unique check (phone ~ '^[6-9][0-9]{9}$'),
  password_hash    text not null,
  session_version  integer not null default 1,  -- bump to sign the manager out everywhere
  disabled         boolean not null default false,
  created_at       timestamptz not null default now()
);

-- One row per PG. A manager can list more than one PG.
create table if not exists public.pgs (
  id                  uuid primary key default gen_random_uuid(),
  manager_id          uuid not null references public.managers(id) on delete cascade,
  name                text not null check (char_length(name) between 2 and 80),
  area                text not null default 'Mahadevapura',
  gender              text not null check (gender in ('Boys','Girls','Co-living')),
  address             text not null default '' check (char_length(address) <= 200),
  landmark            text not null default '' check (char_length(landmark) <= 120),
  phone               text not null check (phone ~ '^[6-9][0-9]{9}$'),
  whatsapp            text not null check (whatsapp ~ '^[6-9][0-9]{9}$'),
  food                text not null default 'No food',
  deposit             integer check (deposit is null or deposit between 0 and 1000000),
  amenities           text[] not null default '{}',
  about               text not null default '' check (char_length(about) <= 1000),
  lat                 double precision check (lat is null or lat between -90 and 90),
  lng                 double precision check (lng is null or lng between -180 and 180),
  photos              text[] not null default '{}',        -- storage paths, first one is the cover
  free_until          timestamptz not null default (now() + interval '2 months'),
  paid_until          timestamptz,                          -- null until the first payment
  hidden              boolean not null default false,       -- admin can hide a PG by hand
  vacancy_updated_at  timestamptz not null default now(),   -- when the manager last updated or confirmed beds
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists pgs_manager_idx on public.pgs(manager_id);
create index if not exists pgs_vacancy_idx on public.pgs(vacancy_updated_at desc);

-- Room types inside a PG, with beds free right now.
create table if not exists public.vacancies (
  id          uuid primary key default gen_random_uuid(),
  pg_id       uuid not null references public.pgs(id) on delete cascade,
  sharing     text not null check (sharing in ('Single','Double','Triple','Four')),
  rent        integer not null check (rent between 0 and 1000000),
  beds_free   integer not null default 0 check (beds_free between 0 and 500),
  roommates   text not null check (roommates in ('Male','Female','Mixed')),
  sort        integer not null default 0
);
create index if not exists vacancies_pg_idx on public.vacancies(pg_id);

-- Payments the admin marks by hand after checking the UPI app.
create table if not exists public.payments (
  id               uuid primary key default gen_random_uuid(),
  pg_id            uuid not null references public.pgs(id) on delete cascade,
  amount           integer not null default 100,
  months           integer not null default 1,
  prev_paid_until  timestamptz,      -- so the admin can undo a mistake
  note             text not null default '',
  created_at       timestamptz not null default now()
);
create index if not exists payments_pg_idx on public.payments(pg_id, created_at desc);

-- Enquiry counts per PG per month (Asia/Kolkata month, like '2026-12').
create table if not exists public.enquiry_stats (
  pg_id     uuid not null references public.pgs(id) on delete cascade,
  month     text not null,
  views     integer not null default 0,
  calls     integer not null default 0,
  whatsapps integer not null default 0,
  primary key (pg_id, month)
);

-- Login attempts, for rate limiting (key is like 'phone:9876543210' or 'ip:1.2.3.4').
create table if not exists public.login_attempts (
  id          bigint generated always as identity primary key,
  key         text not null,
  success     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists login_attempts_key_idx on public.login_attempts(key, created_at desc);

-- Site settings (the payment QR image path lives here).
create table if not exists public.settings (
  key    text primary key,
  value  text not null
);

-- Reviews: name, 1 to 5 stars and a comment, no account needed.
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  pg_id       uuid not null references public.pgs(id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 40),
  stars       smallint not null check (stars between 1 and 5),
  comment     text not null check (char_length(comment) between 3 and 600),
  device_id   uuid not null,          -- random id kept in the reviewer's browser cookie
  ip_hash     text not null,          -- keyed hash of the IP, never the IP itself
  created_at  timestamptz not null default now()
);
create index if not exists reviews_pg_idx     on public.reviews(pg_id, created_at desc);
create index if not exists reviews_device_idx on public.reviews(device_id, created_at desc);
create index if not exists reviews_ip_idx     on public.reviews(ip_hash, created_at desc);

-- Same lock as every other table: only the server (service_role) gets in.
grant all on public.reviews to service_role;
revoke all on public.reviews from anon, authenticated;
alter table public.reviews enable row level security;

-- Visitor counts for the admin page.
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

-- Count one view / call tap / WhatsApp tap.
create or replace function public.bump_stat(p_pg uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m text := to_char(now() at time zone 'Asia/Kolkata', 'YYYY-MM');
begin
  if p_kind not in ('views','calls','whatsapps') then
    raise exception 'bad kind';
  end if;
  insert into enquiry_stats(pg_id, month) values (p_pg, m) on conflict do nothing;
  execute format('update enquiry_stats set %I = %I + 1 where pg_id = $1 and month = $2', p_kind, p_kind)
    using p_pg, m;
end;
$$;
revoke all on function public.bump_stat(uuid, text) from public, anon, authenticated;
grant execute on function public.bump_stat(uuid, text) to service_role;

-- Only the server's service_role key may use these tables; the public anon key gets nothing.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
revoke all on all tables in schema public from anon, authenticated;

-- Lock every table: RLS on, no policies. Only the server (service_role) gets in.
alter table public.managers       enable row level security;
alter table public.pgs            enable row level security;
alter table public.vacancies      enable row level security;
alter table public.payments       enable row level security;
alter table public.enquiry_stats       enable row level security;
alter table public.login_attempts enable row level security;
alter table public.settings       enable row level security;

-- Storage bucket for PG photos and the payment QR. Public read, so photos load fast.
-- Uploads only happen from the server with the service_role key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('findpg', 'findpg', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
