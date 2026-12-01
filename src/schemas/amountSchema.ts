/**
 * Send Amount Zod Schema (`amountSchema.ts`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Reference: Section 2.4
 *
 * What to build:
 * - Factory `buildAmountSchema(balance, corridor)` with custom error messages:
 *   - Number > 0 with at most 2 decimals
 *   - Minimum `5.00`, maximum `5,000.00`
 *   - `amount + fee <= available balance` in the sending currency
 *     (e.g. "You only have CA$1,159.22 in CAD. Enter a smaller amount or add money.")
 */

export {};
