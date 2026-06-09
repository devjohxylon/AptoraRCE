-- Row Level Security policies — strict per-owner tenant isolation.

alter table public.profiles          enable row level security;
alter table public.servers           enable row level security;
alter table public.kits              enable row level security;
alter table public.player_links      enable row level security;
alter table public.population_samples enable row level security;
alter table public.custom_presets    enable row level security;
alter table public.activity_log      enable row level security;
alter table public.waitlist          enable row level security;

-- Helper: does the current user own this server?
create or replace function public.owns_server(target uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.servers s
    where s.id = target and s.owner_id = auth.uid()
  );
$$;

-- profiles: a user manages only their own profile.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select using (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- servers: owner-only full access.
drop policy if exists servers_all on public.servers;
create policy servers_all on public.servers
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- kits: access gated through ownership of the parent server.
drop policy if exists kits_all on public.kits;
create policy kits_all on public.kits
  for all using (public.owns_server(server_id)) with check (public.owns_server(server_id));

drop policy if exists player_links_all on public.player_links;
create policy player_links_all on public.player_links
  for all using (public.owns_server(server_id)) with check (public.owns_server(server_id));

drop policy if exists pop_samples_select on public.population_samples;
create policy pop_samples_select on public.population_samples
  for select using (public.owns_server(server_id));
drop policy if exists pop_samples_insert on public.population_samples;
create policy pop_samples_insert on public.population_samples
  for insert with check (public.owns_server(server_id));

drop policy if exists activity_log_select on public.activity_log;
create policy activity_log_select on public.activity_log
  for select using (public.owns_server(server_id));
drop policy if exists activity_log_insert on public.activity_log;
create policy activity_log_insert on public.activity_log
  for insert with check (public.owns_server(server_id));

-- custom presets: owner full access; everyone can read public ones.
drop policy if exists custom_presets_owner on public.custom_presets;
create policy custom_presets_owner on public.custom_presets
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists custom_presets_public_read on public.custom_presets;
create policy custom_presets_public_read on public.custom_presets
  for select using (is_public = true);

-- waitlist: anyone (including anon) can sign up; nobody can read via the API.
drop policy if exists waitlist_insert on public.waitlist;
create policy waitlist_insert on public.waitlist
  for insert to anon, authenticated with check (true);
