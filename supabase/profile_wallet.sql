
-- WorldSend Phase 3: Member 1 Supabase setup
-- Run this in Supabase SQL Editor before testing sign-up.
-- Creates the profiles and simulated wallets described in Phase 2.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 60),
  home_country text not null check (home_country in ('CA', 'US', 'GB')),
  created_at timestamptz not null default now()
);

create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  currency text not null check (currency in ('CAD', 'USD', 'GBP')),
  balance numeric(12,2) not null default 1000.00 check (balance >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, currency)
);

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;

drop policy if exists profiles_owner_read on public.profiles;
create policy profiles_owner_read
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists profiles_owner_update on public.profiles;
create policy profiles_owner_update
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists wallets_owner_read on public.wallets;
create policy wallets_owner_read
  on public.wallets for select to authenticated
  using (user_id = (select auth.uid()));

-- Wallet rows are seeded here and must only be changed by trusted database code.
-- There are intentionally no authenticated INSERT, UPDATE, or DELETE policies.

create or replace function public.handle_new_worldsend_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_country text;
begin
  v_name := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  v_country := upper(coalesce(new.raw_user_meta_data ->> 'home_country', ''));

  if char_length(v_name) not between 2 and 60 then
    raise exception 'Full name must be between 2 and 60 characters.';
  end if;
  if v_country not in ('CA', 'US', 'GB') then
    raise exception 'Home country must be CA, US, or GB.';
  end if;

  insert into public.profiles (id, full_name, home_country)
  values (new.id, v_name, v_country);

  insert into public.wallets (user_id, currency, balance)
  values
    (new.id, 'CAD', 1000.00),
    (new.id, 'USD', 1000.00),
    (new.id, 'GBP', 1000.00);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_worldsend on auth.users;
create trigger on_auth_user_created_worldsend
  after insert on auth.users
  for each row execute function public.handle_new_worldsend_user();