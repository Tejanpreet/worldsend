# Supabase SQL: run order

Run each file once, in this order, in the Supabase SQL editor.

1. Member 1: profiles, wallets, sign-up trigger (`<member 1 file>.sql`)
2. Member 4: `recipients_history.sql` (recipients, transactions, `advance_transactions()`)
3. Member 2: corridors and `send_transfer()` (`<member 2 file>.sql`), needs recipients, transactions and wallets
4. Member 3: `cheque_deposit.sql` (cheques bucket, `deposit_cheque()`), needs transactions

Steps 3 and 4 are independent of each other.
Each file is safe to re-run unless its header says otherwise.