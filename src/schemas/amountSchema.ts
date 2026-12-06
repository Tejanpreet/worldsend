/**
 * Send Amount Zod Schema (`amountSchema.ts`)
 *
 * Owner: #Gaurab Sapkota -Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Reference: Section 2.4
 *
 * What to build:
 * - Factory `buildAmountSchema(balance, corridor)` with custom error messages:
 *   - Number > 0 with at most 2 decimals
 *   - Minimum `5.00`, maximum `5,000.00`
 *   - `amount + fee <= available balance` in the sending currency
 *     (e.g. "You only have CA$1,159.22 in CAD. Enter a smaller amount or add money.")
 */

import { z } from "zod";

export function buildAmountSchema(balance: number, fee = 0) {
  return z.object({
    amount: z
      .number()
      .min(5, "Minimum transfer amount is 5.00")
      .max(5000, "Maximum transfer amount is 5000.00")
      .refine((amount) => +amount.toFixed(2) === amount, {
        message: "Amount can have at most 2 decimal places",
      })
      .refine((amount) => amount + fee <= balance, {
        message: `You only have ${balance.toFixed(
          2,
        )} available. Enter a smaller amount or add money.`,
      }),
  });
}
