create table public.player_profiles (
  owner_id text primary key references auth."user"(id) on delete cascade,
  selected_accessory text not null default 'none',
  updated_at timestamptz not null default now()
);
alter table public.player_profiles enable row level security;
revoke all on public.player_profiles from public, anon, authenticated;
grant select, insert, update on public.player_profiles to service_role;
