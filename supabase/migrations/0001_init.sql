-- ============================================================================
-- Pulse — initial schema (Phase 1: Unified Gaming Profile + Library)
-- Run this in the Supabase SQL Editor (or via the Supabase CLI).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'platform') then
    create type platform as enum ('steam', 'epic', 'xbox', 'psn', 'gog');
  end if;
end$$;

-- ----------------------------------------------------------------------------
-- profiles — one row per auth user (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique,
  display_name text,
  avatar_url   text,
  bio          text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- platform_accounts — a user's linked gaming accounts (Phase 1: steam only)
-- ----------------------------------------------------------------------------
create table if not exists public.platform_accounts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  platform         platform not null,
  platform_user_id text not null,            -- e.g. SteamID64
  platform_username text,
  avatar_url       text,
  linked_at        timestamptz not null default now(),
  last_synced_at   timestamptz,
  sync_status      text not null default 'idle', -- idle | syncing | error
  unique (user_id, platform)
);

create index if not exists platform_accounts_user_idx
  on public.platform_accounts (user_id);

-- ----------------------------------------------------------------------------
-- games — shared catalog (keyed by steam appid for now)
-- ----------------------------------------------------------------------------
create table if not exists public.games (
  app_id        integer primary key,         -- steam appid
  name          text not null,
  header_image  text,
  capsule_image text,
  genres        text[],
  developer     text,
  publisher     text,
  metadata      jsonb not null default '{}'::jsonb,
  updated_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- user_games — the user's library + playtime (per user, per game)
-- ----------------------------------------------------------------------------
create table if not exists public.user_games (
  user_id          uuid not null references auth.users (id) on delete cascade,
  game_app_id      integer not null references public.games (app_id) on delete cascade,
  playtime_minutes integer not null default 0,
  playtime_2weeks  integer not null default 0,
  last_played_at   timestamptz,
  acquired_at      timestamptz,
  has_stats        boolean not null default false, -- game exposes achievements
  achievements_synced_at timestamptz,              -- null = not yet synced
  achievements_total     integer not null default 0,
  achievements_unlocked  integer not null default 0,
  updated_at       timestamptz not null default now(),
  primary key (user_id, game_app_id)
);

create index if not exists user_games_user_idx on public.user_games (user_id);

-- ----------------------------------------------------------------------------
-- achievements — catalog of all achievements per game
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  game_app_id    integer not null references public.games (app_id) on delete cascade,
  api_name       text not null,
  display_name   text,
  description    text,
  icon           text,
  icon_gray      text,
  hidden         boolean not null default false,
  global_percent real,                       -- rarity (% of players who have it)
  primary key (game_app_id, api_name)
);

-- ----------------------------------------------------------------------------
-- user_achievements — per-user unlock state
-- ----------------------------------------------------------------------------
create table if not exists public.user_achievements (
  user_id              uuid not null references auth.users (id) on delete cascade,
  game_app_id          integer not null,
  achievement_api_name text not null,
  unlocked             boolean not null default false,
  unlocked_at          timestamptz,
  primary key (user_id, game_app_id, achievement_api_name),
  foreign key (game_app_id, achievement_api_name)
    references public.achievements (game_app_id, api_name) on delete cascade
);

create index if not exists user_achievements_user_game_idx
  on public.user_achievements (user_id, game_app_id);

-- ----------------------------------------------------------------------------
-- Auto-create a profile row when a new auth user signs up
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- updated_at maintenance
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles          enable row level security;
alter table public.platform_accounts enable row level security;
alter table public.games             enable row level security;
alter table public.user_games        enable row level security;
alter table public.achievements      enable row level security;
alter table public.user_achievements enable row level security;

-- profiles: anyone signed-in can read (for the future social layer); only the
-- owner can modify their own row.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles
  for select using (true);

drop policy if exists "profiles modify own" on public.profiles;
create policy "profiles modify own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- platform_accounts: owner only.
drop policy if exists "platform_accounts own" on public.platform_accounts;
create policy "platform_accounts own" on public.platform_accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- games & achievements: shared catalog, readable by all signed-in users.
-- Writes happen server-side via the service role (which bypasses RLS).
drop policy if exists "games read" on public.games;
create policy "games read" on public.games for select using (true);

drop policy if exists "achievements read" on public.achievements;
create policy "achievements read" on public.achievements for select using (true);

-- user_games & user_achievements: owner only.
drop policy if exists "user_games own" on public.user_games;
create policy "user_games own" on public.user_games
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_achievements own" on public.user_achievements;
create policy "user_achievements own" on public.user_achievements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
