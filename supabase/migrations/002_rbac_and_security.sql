-- DartNova Migration 002: Server-Enforced RBAC Roles, Role-Escalation Trigger & Argon2id API Keys
-- Execute in Supabase Dashboard -> SQL Editor AFTER 001_dartnova_auth_tables.sql.

-- 1. Add authoritative RBAC role column to public.profiles
alter table public.profiles
  add column if not exists role text not null default 'user'
  check (role in ('user', 'moderator', 'admin'));

create index if not exists idx_profiles_role on public.profiles (role);

-- 2. Prevent self-privilege escalation at the database layer (trigger + RLS)
-- Regular authenticated users can update their display name/avatar, NEVER their own role.
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  if new.role is distinct from old.role then
    -- Allow Postgres superuser / Supabase service_role (where auth.uid() is null)
    if auth.uid() is null then
      return new;
    end if;

    select role into caller_role from public.profiles where id = auth.uid();
    if caller_role is distinct from 'admin' then
      raise exception 'Forbidden: only administrators may modify user roles.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_escalation on public.profiles;
create trigger trg_prevent_role_self_escalation
  before update of role on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- Allow verified admins to read/update user roles (still blocked for regular users by RLS + trigger)
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    auth.uid() = id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

drop policy if exists "Admins can update user roles" on public.profiles;
create policy "Admins can update user roles"
  on public.profiles for update
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- 3. Personal API Keys table (stores ONLY Argon2id PHC hash — NEVER plaintext secrets)
create table if not exists public.api_keys (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  key_prefix text not null unique,
  key_hash text not null check (key_hash like '$argon2id$%' or key_hash like '$scrypt$%'),
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  rate_limit_per_min integer not null default 30 check (rate_limit_per_min between 5 and 120),
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists idx_api_keys_user_id on public.api_keys (user_id);
create index if not exists idx_api_keys_prefix on public.api_keys (key_prefix);

alter table public.api_keys enable row level security;

drop policy if exists "Users manage own API keys" on public.api_keys;
create policy "Users manage own API keys"
  on public.api_keys for all
  using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
