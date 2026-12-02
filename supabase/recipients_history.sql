

-- recipients ---------------------------------------------------------------
create table if not exists public.recipients (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name      text not null check (char_length(full_name) between 2 and 60),
  country        text not null check (country in ('PH','NG','IN','KE','MX')),
  phone          text not null check (regexp_replace(phone, '\s', '', 'g') ~ '^\+[1-9][0-9]{7,13}$'),
  payout_account text not null check (payout_account ~ '^[A-Za-z0-9]{6,34}$'),
  created_at     timestamptz not null default now()
);

-- transactions -------------------------------------------------------------
create table if not exists public.transactions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind             text not null check (kind in ('Transfer','Deposit')),
  currency         text not null check (currency in ('CAD','USD','GBP')),
  amount           numeric(12,2) not null check (amount > 0),
  fee              numeric(12,2) not null default 0 check (fee >= 0),
  recipient_id     uuid references public.recipients(id) on delete set null,
  recipient_name   text,
  rate             numeric(14,4),
  receive_currency text,
  receive_amount   numeric(14,2),
  front_image_path text,
  back_image_path  text,
  status           text not null default 'Pending'
                   check (status in ('Pending','Processing','Successful','Failed')),
  reference        text not null unique,
  created_at       timestamptz not null default now()
);

create index if not exists transactions_user_created_idx
  on public.transactions (user_id, created_at desc);

-- RLS: recipients (owner full CRUD) ---------------------------------------
alter table public.recipients enable row level security;

-- POLICIES: recipients (owner full CRUD) ---------------------------------------
drop policy if exists "recipients_select_own" on public.recipients;
drop policy if exists "recipients_insert_own" on public.recipients;
drop policy if exists "recipients_update_own" on public.recipients;
drop policy if exists "recipients_delete_own" on public.recipients;

create policy "recipients_select_own" on public.recipients
  for select to authenticated using (user_id = auth.uid());
create policy "recipients_insert_own" on public.recipients
  for insert to authenticated with check (user_id = auth.uid());
create policy "recipients_update_own" on public.recipients
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "recipients_delete_own" on public.recipients
  for delete to authenticated using (user_id = auth.uid());

-- RLS: transactions (read-only from the app; only RPCs write) -------------
alter table public.transactions enable row level security;

-- POLICY: transactions (read-only from the app; only RPCs write) -------------
drop policy if exists "transactions_select_own" on public.transactions;
create policy "transactions_select_own" on public.transactions
  for select to authenticated using (user_id = auth.uid());

revoke insert, update, delete on public.transactions from anon, authenticated;
grant select on public.transactions to authenticated;

-- advance_transactions() ---------------------------------------------------
create or replace function public.advance_transactions()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  t         record;
  v_age     double precision;
  v_account text;
  v_fail    boolean;
begin
  if v_uid is null then
    return;
  end if;

  -- FOR UPDATE locks the rows, so two screens calling this at once
  -- can never credit a deposit or refund a transfer twice.
  for t in
    select * from public.transactions
    where user_id = v_uid and status in ('Pending', 'Processing')
    order by created_at
    for update
  loop
    v_age := extract(epoch from (now() - t.created_at));

    if v_age >= 90 then
      if t.kind = 'Transfer' then
        select regexp_replace(r.payout_account, '\s', '', 'g') into v_account
        from public.recipients r where r.id = t.recipient_id;

        v_fail := coalesce(v_account like '%0000', false);
        if v_fail then
          update public.wallets
             set balance = balance + t.amount + t.fee
           where user_id = v_uid and currency = t.currency;
        end if;
      else
        v_fail := (round(t.amount * 100)::bigint % 100) = 13;
        if not v_fail then
          update public.wallets
             set balance = balance + t.amount
           where user_id = v_uid and currency = t.currency;
        end if;
      end if;

      update public.transactions
         set status = case when v_fail then 'Failed' else 'Successful' end
       where id = t.id;

    elsif v_age >= 30 and t.status = 'Pending' then
      update public.transactions set status = 'Processing' where id = t.id;
    end if;
  end loop;
end;
$$;

revoke all on function public.advance_transactions() from public, anon;
grant execute on function public.advance_transactions() to authenticated;