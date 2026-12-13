create table public.episodes (
  id bigint primary key,
  season int not null,
  episode int not null,
  title text not null,
  overview text not null,
  air_date date,
  runtime int,
  rating real not null,
  votes int not null,
  still text,
  match jsonb not null,
  lift jsonb not null,
  reason text not null,
  unique (season, episode)
);

alter table public.episodes enable row level security;

create policy "public read" on public.episodes
  for select to anon, authenticated using (true);

grant select on public.episodes to anon, authenticated;
