create extension if not exists pgcrypto;

create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  default_symbol text not null default 'BTC/USD',
  default_timeframe text not null default '1h',
  default_layout text not null default 'single',
  provider_mode text not null default 'auto',
  theme text not null default 'dark',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Primary Watchlist',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.watchlist_items (
  id uuid primary key default gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  instrument_id text not null,
  created_at timestamptz not null default now(),
  unique (watchlist_id, instrument_id)
);

create table if not exists public.historical_candles (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  timeframe text not null,
  provider text not null,
  time timestamptz not null,
  open double precision not null,
  high double precision not null,
  low double precision not null,
  close double precision not null,
  volume double precision not null default 0,
  created_at timestamptz not null default now(),
  unique (symbol, timeframe, time, provider)
);

create table if not exists public.ai_analysis_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  symbol text not null,
  signal text not null,
  confidence integer not null,
  risk text not null,
  summary text not null,
  reasoning text[] not null,
  entry_price double precision,
  tp_levels double precision[],
  sl_price double precision,
  position_size_hint double precision,
  strategy text,
  asset_class text not null,
  timeframe text not null,
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  instrument_id text not null,
  condition text not null,
  target_price double precision,
  note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists historical_candles_symbol_time_idx
  on public.historical_candles(symbol, timeframe, time desc);

create index if not exists ai_analysis_history_symbol_generated_idx
  on public.ai_analysis_history(symbol, generated_at desc);

alter table public.user_preferences enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.ai_analysis_history enable row level security;
alter table public.alerts enable row level security;

create policy if not exists "users manage own preferences"
  on public.user_preferences
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy if not exists "users manage own watchlists"
  on public.watchlists
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy if not exists "users manage own watchlist items"
  on public.watchlist_items
  for all
  using (
    exists (
      select 1
      from public.watchlists
      where public.watchlists.id = watchlist_id
        and public.watchlists.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.watchlists
      where public.watchlists.id = watchlist_id
        and public.watchlists.user_id = auth.uid()
    )
  );

create policy if not exists "users view own ai history"
  on public.ai_analysis_history
  for select
  using (user_id is null or auth.uid() = user_id);

create policy if not exists "users insert own ai history"
  on public.ai_analysis_history
  for insert
  with check (user_id is null or auth.uid() = user_id);

create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  symbol text,
  title text not null,
  source text,
  url text,
  published_at timestamptz,
  summary text,
  full_article text,
  sentiment text,
  impact text,
  tags text[],
  created_at timestamptz not null default now()
);

create index if not exists news_articles_symbol_idx
  on public.news_articles(symbol, published_at desc);

alter table public.news_articles enable row level security;

create policy if not exists "public read news"
  on public.news_articles
  for select
  using (true);

create policy if not exists "insert news by service"
  on public.news_articles
  for insert
  with check (true);

create policy if not exists "users manage own alerts"
  on public.alerts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
