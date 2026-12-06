
-- ============================================================================
-- Corridors table + SAMPLE routes. Run 3rd: after recipients_history.sql, BEFORE send_transfer.sql
-- (send_transfer() refers to public.corridors, so the table must exist first).
-- Safe to re-run. Column names match src/types/models.ts (Corridor).
-- ============================================================================
create table if not exists public.corridors (
  id uuid primary key default gen_random_uuid(),
  send_country text not null check (send_country in ('CA','US','GB')),
  send_currency text not null check (send_currency in ('CAD','USD','GBP')),
  receive_country text not null check (receive_country in ('PH','NG','IN','KE','MX')),
  receive_currency text not null,
  rate numeric(14,4) not null check (rate > 0),          -- 1 send unit = rate receive units (SAMPLE)
  flat_fee numeric(8,2) not null default 0,
  percent_fee numeric(5,2) not null default 0,           -- 1.00 means 1%
  rate_as_of date not null,
  unique (send_country, receive_country)
);

alter table public.corridors enable row level security;
drop policy if exists "corridors_authenticated_select" on public.corridors;
create policy "corridors_authenticated_select" on public.corridors
  for select to authenticated using (true);
revoke insert, update, delete on public.corridors from anon, authenticated;

insert into public.corridors (send_country, send_currency, receive_country, receive_currency, rate, flat_fee, percent_fee, rate_as_of) values
  ('CA','CAD','PH','PHP',41.2000,1.99,1.00,'2026-11-22'),
  ('CA','CAD','NG','NGN',1050.0000,2.50,2.00,'2026-11-22'),
  ('CA','CAD','IN','INR',61.5000,1.99,1.00,'2026-11-22'),
  ('CA','CAD','KE','KES',93.0000,1.99,1.00,'2026-11-22'),
  ('CA','CAD','MX','MXN',13.2000,1.99,1.00,'2026-11-22'),
  ('US','USD','PH','PHP',56.9000,1.99,1.00,'2026-11-22'),
  ('US','USD','NG','NGN',1450.0000,2.50,2.00,'2026-11-22'),
  ('US','USD','IN','INR',85.0000,1.99,1.00,'2026-11-22'),
  ('US','USD','KE','KES',129.0000,1.99,1.00,'2026-11-22'),
  ('US','USD','MX','MXN',18.2000,1.99,1.00,'2026-11-22'),
  ('GB','GBP','PH','PHP',72.5000,1.99,1.00,'2026-11-22'),
  ('GB','GBP','NG','NGN',1850.0000,2.50,2.00,'2026-11-22'),
  ('GB','GBP','IN','INR',108.0000,1.99,1.00,'2026-11-22'),
  ('GB','GBP','KE','KES',164.0000,1.99,1.00,'2026-11-22'),
  ('GB','GBP','MX','MXN',23.0000,1.99,1.00,'2026-11-22')
on conflict (send_country, receive_country) do nothing;