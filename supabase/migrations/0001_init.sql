-- RustForge initial schema
-- Multi-tenant model: every row is owned by an auth user and isolated via RLS.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type subscription_tier as enum ('free', 'pro', 'elite');
exception when duplicate_object then null; end $$;

do $$ begin
  create type server_status as enum ('online', 'offline', 'restarting', 'unknown');
exception when duplicate_object then null; end $$;

do $$ begin
  create type wipe_schedule as enum ('weekly', 'biweekly', 'monthly', 'forced', 'custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type preset_category as enum ('growth', 'vanilla-plus', 'boosted', 'hardcore', 'event');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  avatar_url   text,
  discord_id   text,
  tier         subscription_tier not null default 'free',
  created_at   timestamptz not null default now()
);

-- Auto-create a profile when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Servers
-- ---------------------------------------------------------------------------
create table if not exists public.servers (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null references public.profiles(id) on delete cascade,
  name               text not null,
  rcon_host          text not null,
  rcon_port          integer not null default 28016,
  -- Secret material is stored encrypted via Supabase Vault; this column holds
  -- the vault secret id, never the plaintext password.
  rcon_secret_id     uuid,
  host_label         text,
  region             text,
  max_players        integer not null default 100,
  status             server_status not null default 'unknown',
  current_players    integer not null default 0,
  wipe_schedule      wipe_schedule not null default 'weekly',
  next_wipe_at       timestamptz,
  settings           jsonb not null default '{}'::jsonb,
  applied_preset     text,
  discord_guild_id   text,
  killfeed_channel   text,
  chat_relay_channel text,
  alerts_channel     text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists servers_owner_idx on public.servers(owner_id);

-- ---------------------------------------------------------------------------
-- Kits
-- ---------------------------------------------------------------------------
create table if not exists public.kits (
  id                uuid primary key default gen_random_uuid(),
  server_id         uuid not null references public.servers(id) on delete cascade,
  name              text not null,
  description       text,
  items             jsonb not null default '[]'::jsonb,
  cooldown          integer not null default 24,
  cooldown_unit     text not null default 'hours',
  required_role_id  text,
  max_uses_per_wipe integer not null default 0,
  vip_tier          integer not null default 0,
  enabled           boolean not null default true,
  created_at        timestamptz not null default now()
);
create index if not exists kits_server_idx on public.kits(server_id);

-- ---------------------------------------------------------------------------
-- Player links (Discord <-> in-game)
-- ---------------------------------------------------------------------------
create table if not exists public.player_links (
  id         uuid primary key default gen_random_uuid(),
  server_id  uuid not null references public.servers(id) on delete cascade,
  discord_id text not null,
  gamertag   text not null,
  player_id  text,
  verified   boolean not null default false,
  linked_at  timestamptz not null default now(),
  unique (server_id, discord_id)
);
create index if not exists player_links_server_idx on public.player_links(server_id);

-- ---------------------------------------------------------------------------
-- Population samples (analytics time-series)
-- ---------------------------------------------------------------------------
create table if not exists public.population_samples (
  id         bigint generated always as identity primary key,
  server_id  uuid not null references public.servers(id) on delete cascade,
  ts         timestamptz not null default now(),
  players    integer not null default 0,
  queued     integer not null default 0,
  joining    integer not null default 0
);
create index if not exists pop_samples_server_ts_idx on public.population_samples(server_id, ts desc);

-- ---------------------------------------------------------------------------
-- Custom (user-saved) presets
-- ---------------------------------------------------------------------------
create table if not exists public.custom_presets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  slug        text not null,
  name        text not null,
  category    preset_category not null default 'growth',
  tagline     text,
  description text,
  settings    jsonb not null default '{}'::jsonb,
  is_public   boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (owner_id, slug)
);
create index if not exists custom_presets_owner_idx on public.custom_presets(owner_id);

-- ---------------------------------------------------------------------------
-- Audit / activity log
-- ---------------------------------------------------------------------------
create table if not exists public.activity_log (
  id         bigint generated always as identity primary key,
  server_id  uuid not null references public.servers(id) on delete cascade,
  actor      text,
  action     text not null,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_server_idx on public.activity_log(server_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Waitlist (public landing page)
-- ---------------------------------------------------------------------------
create table if not exists public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null unique,
  server_pop text,
  referral   text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists servers_touch_updated on public.servers;
create trigger servers_touch_updated
  before update on public.servers
  for each row execute function public.touch_updated_at();
