-- ============================================================================
-- #Gaurab Sapkota -member 2
-- Fixes:
-- checks recipient ownership
-- validates destination country
-- populates recipient_name
-- deducts amount + transfer fee from wallet
-- validates balance before transfer creation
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

    c public.corridors;
    r public.recipients;

    v_fee numeric;
    v_total numeric;
    v_reference text;
    v_inserted public.transactions;
begin

    if v_user_id is null then
        raise exception 'Authentication required.';
    end if;

    if p_corridor_id is null
       or p_recipient_id is null
       or p_send_amount is null then
        raise exception 'Corridor, recipient and amount are required.';
    end if;

    if p_send_amount < 5.00
       or p_send_amount > 5000.00
       or round(p_send_amount, 2) <> p_send_amount then
        raise exception
        'Transfer amount must be between 5.00 and 5000.00 with at most 2 decimals.';
    end if;

    select *
    into c
    from public.corridors
    where id = p_corridor_id;

    if not found then
        raise exception 'Invalid corridor.';
    end if;

    select *
    into r
    from public.recipients
    where id = p_recipient_id
      and user_id = v_user_id;

    if not found then
        raise exception 'Unknown recipient.';
    end if;

    if r.country <> c.receive_country then
        raise exception
        'That recipient lives in a different country.';
    end if;

    v_fee := round(
        c.flat_fee
        + (c.percent_fee / 100 * p_send_amount),
        2
    );

    v_total := p_send_amount + v_fee;

    update public.wallets
       set balance = balance - v_total
     where user_id = v_user_id
       and currency = c.send_currency
       and balance >= v_total;

    if not found then
        raise exception 'Not enough balance in that wallet.';
    end if;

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
        kind,
        currency,
        amount,
        fee,
        recipient_id,
        recipient_name,
        rate,
        receive_currency,
        receive_amount,
        status,
        reference
    )
    values (
        v_user_id,
        'Transfer',
        c.send_currency,
        round(p_send_amount, 2),
        v_fee,
        r.id,
        r.full_name,
        c.rate,
        c.receive_currency,
        round(p_send_amount * c.rate, 2),
        'Pending',
        v_reference
    )
    returning *
    into v_inserted;

    return v_inserted;

end;
$$;

revoke all on function public.send_transfer(uuid, uuid, numeric)
from public, anon;

grant execute on function public.send_transfer(uuid, uuid, numeric)
to authenticated;