-- FindPG reviews. Run this once in Supabase > SQL Editor if your database was set up
-- before reviews existed. It is safe to run more than once. (schema.sql includes it too.)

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
