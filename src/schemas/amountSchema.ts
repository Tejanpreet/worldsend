/**
 * Send Amount Zod Schema (`amountSchema.ts`)
 *
 * Owner: #Gaurab Sapkota -Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Reference: Section 2.4
 *
 * `buildAmountSchema(balance, fee, currency)` checks, with our own messages:
 * - a number with at most 2 decimals
 * - minimum 5.00, maximum 5,000.00
 * - amount + fee <= available balance in the sending currency
 */

import { z } from "zod";
import { formatMoney } from "../lib/money";

export function buildAmountSchema(balance: number, fee = 0, currency = "CAD") {
  return z.object({
    amount: z
      .number()
      .min(5, `The smallest amount is ${formatMoney(5, currency)}.`)
      .max(5000, `The largest amount is ${formatMoney(5000, currency)}.`)
      .refine((amount) => +amount.toFixed(2) === amount, {
        message: "Amount can have at most 2 decimal places.",
      })
      .refine((amount) => +(amount + fee).toFixed(2) <= balance, {
        message: `You only have ${formatMoney(balance, currency)} in ${currency}. Enter a smaller amount or add money.`,
      }),
  });
}
