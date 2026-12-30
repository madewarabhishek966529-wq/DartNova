-- DartNova Authentication & User Data Schema Migration
-- Run in Supabase Dashboard -> SQL Editor

-- 1. Public User Profiles (synced automatically on signup)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger to auto-create profile row when a new auth.users account is created
create or replace function public.handle_new_dartnova_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_dartnova on auth.users;
create trigger on_auth_user_created_dartnova
  after insert on auth.users
  for each row execute procedure public.handle_new_dartnova_user();

-- 2. Saved / Favorite Animations (RLS strictly scoped to owner)
create table if not exists public.user_favorites (
  user_id uuid references auth.users(id) on delete cascade not null,
  component_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, component_id)
);

alter table public.user_favorites enable row level security;

drop policy if exists "Users manage own favorites" on public.user_favorites;
create policy "Users manage own favorites"
  on public.user_favorites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Recently Accessed Components (RLS strictly scoped to owner)
create table if not exists public.user_recent_components (
  user_id uuid references auth.users(id) on delete cascade not null,
  component_id text not null,
  accessed_at timestamptz not null default now(),
  primary key (user_id, component_id)
);

alter table public.user_recent_components enable row level security;

drop policy if exists "Users manage own recent components" on public.user_recent_components;
create policy "Users manage own recent components"
  on public.user_recent_components for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
