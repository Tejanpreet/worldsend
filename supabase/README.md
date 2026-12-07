# Supabase SQL: run order

Run each file once, in this order, in the Supabase SQL editor. Use a new query for each file and wait for "Success" before running the next one.

1. Member 1: `profile_wallet.sql` (profiles, wallets, sign-up trigger)
2. Member 4: `recipients_history.sql` (recipients, transactions, `advance_transactions()`)
3. Member 2: `corridors.sql` (corridors table and sample routes). It must run before `send_transfer.sql`.
4. Member 2: `send_transfer.sql` (`send_transfer()` function). It needs recipients, transactions, wallets and corridors.
5. Member 3: `cheque_deposit.sql` (cheques bucket, `deposit_cheque()`). It needs transactions.

Steps 4 and 5 are independent of each other.
Each file is safe to re-run unless its header says otherwise.

## Setup notes

- In Supabase, go to Authentication and switch **Confirm email** off while testing.
- Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never commit `.env`, and never use the secret key in the app.
- If the app shows "permission denied for table ...", the table is missing a `grant ... to authenticated` line.
