-- ============================================================
-- WORLD SEND: PROFILES AND WALLETS
-- ============================================================

-- 1. PROFILES TABLE

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null
        check (char_length(btrim(full_name)) between 2 and 60),
    home_country text not null
        check (home_country in ('CA', 'US', 'GB')),
    created_at timestamptz not null default now()
);


-- 2. WALLETS TABLE

create table if not exists public.wallets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    currency text not null check (currency in ('CAD', 'USD', 'GBP')),
    balance numeric(12,2) not null default 1000.00
        check (balance >= 0),
    created_at timestamptz not null default now(),

    unique (user_id, currency)
);


-- 3. ENABLE RLS

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;


-- 4. PROFILE POLICIES

drop policy if exists profiles_owner_read on public.profiles;

create policy profiles_owner_read
on public.profiles
for select
to authenticated
using (id = auth.uid());


drop policy if exists profiles_owner_update on public.profiles;

create policy profiles_owner_update
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());


-- 5. WALLET POLICIES

drop policy if exists wallets_owner_read on public.wallets;

create policy wallets_owner_read
on public.wallets
for select
to authenticated
using (user_id = auth.uid());


-- 6. DATABASE PERMISSIONS

grant select, update on public.profiles to authenticated;
grant select on public.wallets to authenticated;

revoke insert, update, delete on public.wallets
from anon, authenticated;


-- 7. AUTOMATIC USER CREATION FUNCTION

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

    v_name := btrim(
        coalesce(new.raw_user_meta_data ->> 'full_name', '')
    );

    v_country := upper(
        coalesce(new.raw_user_meta_data ->> 'home_country', '')
    );

    if char_length(v_name) not between 2 and 60 then
        raise exception 'Full name must be between 2 and 60 characters.';
    end if;

    if v_country not in ('CA', 'US', 'GB') then
        raise exception 'Home country must be CA, US, or GB.';
    end if;

    insert into public.profiles (
        id,
        full_name,
        home_country
    )
    values (
        new.id,
        v_name,
        v_country
    );

    insert into public.wallets (
        user_id,
        currency,
        balance
    )
    values
        (new.id, 'CAD', 1000.00),
        (new.id, 'USD', 1000.00),
        (new.id, 'GBP', 1000.00);

    return new;

end;
$$;


-- 8. AUTHENTICATION TRIGGER

drop trigger if exists on_auth_user_created_worldsend
on auth.users;

create trigger on_auth_user_created_worldsend
after insert on auth.users
for each row
execute function public.handle_new_worldsend_user();;