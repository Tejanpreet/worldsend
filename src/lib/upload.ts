/**
 * Cheque Photo Upload Helper (`upload.ts`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Phase 2 Reference: Sections 1.2, 3.3, 3.4, 3.5 & 4.2
 *
 * What to build:
 * - Generate `deposit_id` as a UUID before uploading.
 * - Upload front & back JPEGs to private `cheques` bucket at:
 *   `<user_id>/<deposit_id>-front.jpg` and `<user_id>/<deposit_id>-back.jpg` (with `upsert: true` so retries overwrite).
 * - Call Supabase RPC `deposit_cheque(deposit_id, currency, amount, front_path, back_path)`.
 * - Delete local cached photos after successful upload; on upload failure throw without calling `deposit_cheque`.
 */

export {};
