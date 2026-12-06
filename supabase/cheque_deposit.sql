-- ============================================================================
-- Cheque Deposit Storage Bucket, Policies & RPC
-- Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
-- Status: Complete
-- Phase 2 Reference: Sections 3.3, 3.4 & 3.5
--
-- Note for Member 1 / Supabase setup:
-- Run this script in the Supabase SQL Editor AFTER creating `public.transactions`.
-- It creates:
--   1. The private `cheques` Storage bucket (no public links).
--   2. Owner-only SELECT, INSERT, and UPDATE Storage policies (no DELETE).
--   3. `public.deposit_cheque(deposit_id, currency, amount, front_path, back_path)`
--      RPC returning the newly inserted Pending `public.transactions` row.
-- ============================================================================

-- 1. Private `cheques` Storage bucket
insert into storage.buckets (id, name, public)
values ('cheques', 'cheques', false)
on conflict (id) do nothing;

-- 2. Storage RLS policies on `storage.objects` (owner-only folder, retry overwrite allowed, delete disallowed)
drop policy if exists "cheques_owner_select" on storage.objects;
create policy "cheques_owner_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'cheques'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "cheques_owner_insert" on storage.objects;
create policy "cheques_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'cheques'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "cheques_owner_update" on storage.objects;
create policy "cheques_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'cheques'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'cheques'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. `deposit_cheque` RPC function (Phase 2, Section 3.5)
create or replace function public.deposit_cheque(
  deposit_id uuid,
  currency text,
  amount numeric,
  front_path text,
  back_path text
)
returns public.transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_expected_front text;
  v_expected_back text;
  v_reference text;
  v_inserted public.transactions;
begin
  if v_user_id is null then
    raise exception 'Authentication required.';
  end if;

  if deposit_id is null then
    raise exception 'Deposit ID is required.';
  end if;

  if currency not in ('CAD', 'USD', 'GBP') then
    raise exception 'Currency must be CAD, USD, or GBP.';
  end if;

  if amount is null or amount < 1.00 or amount > 2000.00 or round(amount, 2) <> amount then
    raise exception 'Deposit amount must be between 1.00 and 2000.00 with at most 2 decimals.';
  end if;

  if exists (select 1 from public.transactions t where t.id = deposit_id) then
    raise exception 'This deposit ID has already been used.';
  end if;

  v_expected_front := v_user_id::text || '/' || deposit_id::text || '-front.jpg';
  v_expected_back  := v_user_id::text || '/' || deposit_id::text || '-back.jpg';

  if front_path is distinct from v_expected_front or back_path is distinct from v_expected_back then
    raise exception 'Both cheque photo paths must belong to your folder and match this deposit ID.';
  end if;

  if not exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'cheques'
      and o.name = v_expected_front
  ) or not exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'cheques'
      and o.name = v_expected_back
  ) then
    raise exception 'Both front and back cheque photos must be uploaded before submitting.';
  end if;

  -- Generate a unique WS-######## reference
  loop
    v_reference := 'WS-' || lpad((floor(random() * 100000000))::bigint::text, 8, '0');
    exit when not exists (select 1 from public.transactions t where t.reference = v_reference);
  end loop;

  insert into public.transactions (
    id,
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
    front_image_path,
    back_image_path,
    status,
    reference
  )
  values (
    deposit_id,
    v_user_id,
    'Deposit',
    currency,
    round(amount, 2),
    0,
    null,
    null,
    null,
    null,
    null,
    front_path,
    back_path,
    'Pending',
    v_reference
  )
  returning * into v_inserted;

  return v_inserted;
end;
$$;

revoke all on function public.deposit_cheque(uuid, text, numeric, text, text) from public;
grant execute on function public.deposit_cheque(uuid, text, numeric, text, text) to authenticated;
