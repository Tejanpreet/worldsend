/**
 * DepositContext — Shared Cheque Deposit Draft State.
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Phase 2 Reference: Sections 2.1 & 2.2
 *
 * What to build:
 * - Provide `{ draft, setDraft, clearDraft }` typed with `DepositDraft` (`src/types/models.ts`).
 * - Initial state: `{ currency: "CAD", amount: null, frontUri: null, backUri: null }`.
 * - Wrap signed-in screens in `src/app/_layout.tsx`.
 * - Updated by `deposit/cheque.tsx` (currency, amount) and `deposit/camera.tsx` (frontUri, backUri).
 * - Cleared by "Done" on `deposit/result.tsx` or when navigating back from `deposit/cheque.tsx`.
 */

export {};
