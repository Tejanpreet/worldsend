/**
 * Recipient Zod Schema (`recipientSchema.ts`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Reference: Section 2.4
 *
 * What to build:
 * - `recipientSchema` (shared by `recipient/new.tsx` and `recipient/[id].tsx`) with custom error messages:
 *   - `full_name`: 2–60 characters
 *   - `country`: receiving country (`PH | NG | IN | KE | MX`)
 *   - `phone`: starts with `+` and country code followed by 8–14 digits (spaces ignored)
 *   - `payout_account`: 6–34 letters or digits
 */

export {};
