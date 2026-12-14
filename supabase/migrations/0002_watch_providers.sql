-- Per-season cache of TMDB watch providers. Only the edge function (service role) touches it.
create table public.watch_providers (
  season int primary key,
  data jsonb not null,
  fetched_at timestamptz not null default now()
);

alter table public.watch_providers enable row level security;
