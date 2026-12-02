-- ============================================================================
-- Send Transfer Corridors, RLS Policies & RPC
-- Owner: Member 2 (Gaurab Sapkota — Send Money Flow & Local Persistence)
-- Status: Complete
-- Phase 3 Reference: Send Money Flow
--
-- Creates corridors table, sample data and send_transfer RPC
-- ============================================================================
-- 1. CORRIDORS TABLE
-- ============================================================================

create table if not exists public.corridors (
    id uuid primary key default gen_random_uuid(),

    source_country text not null,
    destination_country text not null,

    source_currency text not null,
    destination_currency text not null,

    exchange_rate numeric(12,4) not null,
    transfer_fee numeric(12,2) not null,

    created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. ENABLE RLS
-- ============================================================================

alter table public.corridors enable row level security;

drop policy if exists "corridors_authenticated_select"
on public.corridors;

create policy "corridors_authenticated_select"
on public.corridors
for select
to authenticated
using (true);

-- ============================================================================
-- 3. SAMPLE CORRIDOR DATA
-- ============================================================================

insert into public.corridors (
    source_country,
    destination_country,
    source_currency,
    destination_currency,
    exchange_rate,
    transfer_fee
)
values

('Canada','India','CAD','INR',60.80,4.99),
('Canada','Philippines','CAD','PHP',41.20,4.99),
('Canada','Pakistan','CAD','PKR',205.40,5.99),
('Canada','United States','CAD','USD',0.74,2.99),
('Canada','United Kingdom','CAD','GBP',0.58,3.99),

('Canada','Mexico','CAD','MXN',13.15,4.99),
('Canada','Australia','CAD','AUD',1.11,3.99),
('Canada','Bangladesh','CAD','BDT',81.50,5.99),
('Canada','Nepal','CAD','NPR',96.40,5.99),
('Canada','Sri Lanka','CAD','LKR',220.25,5.99),

('Canada','Germany','CAD','EUR',0.68,3.99),
('Canada','France','CAD','EUR',0.68,3.99),
('Canada','Italy','CAD','EUR',0.68,3.99),
('Canada','China','CAD','CNY',5.40,4.99),
('Canada','Japan','CAD','JPY',107.60,4.99)

on conflict do nothing;

-- ============================================================================
-- 4. SEND TRANSFER RPC
-- ============================================================================

create or replace function public.send_transfer(
    p_corridor_id uuid,
    p_recipient_id uuid,
    p_send_amount numeric
)
returns public.transactions
language plpgsql
security definer
set search_path = public
as $$
declare

    v_user_id uuid := auth.uid();

    v_corridor public.corridors;

    v_reference text;

    v_receive_amount numeric;
    v_fee numeric;

    v_inserted public.transactions;

begin

    if v_user_id is null then
        raise exception 'Authentication required.';
    end if;

    if p_corridor_id is null then
        raise exception 'Corridor is required.';
    end if;

    if p_recipient_id is null then
        raise exception 'Recipient is required.';
    end if;

    if p_send_amount is null then
        raise exception 'Amount is required.';
    end if;

    if p_send_amount < 5.00
       or p_send_amount > 5000.00 then
        raise exception
        'Transfer amount must be between 5.00 and 5000.00.';
    end if;

    select *
    into v_corridor
    from public.corridors
    where id = p_corridor_id;

    if not found then
        raise exception 'Invalid corridor.';
    end if;

    v_fee := round(v_corridor.transfer_fee, 2);

    v_receive_amount :=
        round(
            p_send_amount * v_corridor.exchange_rate,
            2
        );

    -- Generate unique WS reference

    loop
        v_reference :=
            'WS-' ||
            lpad(
                (floor(random() * 100000000))::bigint::text,
                8,
                '0'
            );

        exit when not exists (
            select 1
            from public.transactions t
            where t.reference = v_reference
        );
    end loop;

    insert into public.transactions (
        user_id,
        recipient_id,

        kind,

        currency,
        amount,
        fee,

        receive_currency,
        receive_amount,
        rate,

        status,

        reference
    )
    values (
        v_user_id,
        p_recipient_id,

        'Transfer',

        v_corridor.source_currency,
        round(p_send_amount, 2),
        v_fee,

        v_corridor.destination_currency,
        v_receive_amount,
        v_corridor.exchange_rate,

        'Pending',

        v_reference
    )
    returning *
    into v_inserted;

    return v_inserted;

end;
$$;

revoke all on function public.send_transfer(uuid, uuid, numeric)
from public;

grant execute on function public.send_transfer(uuid, uuid, numeric)
to authenticated;
