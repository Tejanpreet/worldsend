/**
 * Deposit Cheque Zod Schema (`depositSchema.ts`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Section 2.4 & Figure 20
 *
 * Exports:
 * - `depositSchema`: Zod schema validating wallet currency (`CAD | USD | GBP`),
 *   cheque amount (`1.00` to `2,000.00`, at most 2 decimals), and front/back photo URIs,
 *   using custom error messages everywhere (no Zod defaults).
 * - `DepositValidationInput`, `DepositValidationErrors`, `DepositValidationResult`.
 * - `validateDeposit(input)`: runs `depositSchema.safeParse` and returns structured field errors
 *   plus the parsed numeric `amountNumber` when valid.
 */

import { z } from "zod";
import type { Currency } from "@/types/models";

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export const depositSchema = z
  .object({
    currency: z.enum(["CAD", "USD", "GBP"], {
      error: "Choose a CAD, USD, or GBP wallet.",
    }),
    amountText: z
      .string({ error: "Enter the cheque amount." })
      .superRefine((raw, ctx) => {
        const trimmed = raw.trim();
        if (!trimmed) {
          ctx.addIssue({
            code: "custom",
            message: "Enter the cheque amount.",
          });
          return;
        }
        if (!AMOUNT_PATTERN.test(trimmed)) {
          ctx.addIssue({
            code: "custom",
            message: "Enter a valid amount with up to 2 decimal places.",
          });
          return;
        }
        const value = Number(trimmed);
        if (!Number.isFinite(value) || value < 1) {
          ctx.addIssue({
            code: "custom",
            message: "Cheque amount must be at least 1.00.",
          });
          return;
        }
        if (value > 2000) {
          ctx.addIssue({
            code: "custom",
            message: "Cheque amount cannot exceed 2,000.00.",
          });
        }
      }),
    frontUri: z.string().nullable(),
    backUri: z.string().nullable(),
  })
  .superRefine((data, ctx) => {
    const hasFront =
      typeof data.frontUri === "string" && data.frontUri.trim().length > 0;
    const hasBack =
      typeof data.backUri === "string" && data.backUri.trim().length > 0;

    if (!hasFront || !hasBack) {
      ctx.addIssue({
        code: "custom",
        path: ["photos"],
        message: "Add a photo of the front and the back to continue.",
      });
    }
  });

export type DepositValidationInput = {
  currency: Currency;
  amountText: string;
  frontUri: string | null;
  backUri: string | null;
};

export type DepositValidationErrors = {
  currency?: string;
  amount?: string;
  photos?: string;
};

export type DepositValidationResult = {
  valid: boolean;
  errors: DepositValidationErrors;
  amountNumber: number | null;
};

/** Validates the Deposit Cheque form and returns custom per-field error messages. */
export function validateDeposit(
  input: DepositValidationInput
): DepositValidationResult {
  const parsed = depositSchema.safeParse(input);

  if (parsed.success) {
    return {
      valid: true,
      errors: {},
      amountNumber: Number(parsed.data.amountText.trim()),
    };
  }

  const errors: DepositValidationErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === "currency" && !errors.currency) {
      errors.currency = issue.message;
    } else if (field === "amountText" && !errors.amount) {
      errors.amount = issue.message;
    } else if (field === "photos" && !errors.photos) {
      errors.photos = issue.message;
    }
  }

  return {
    valid: false,
    errors,
    amountNumber: null,
  };
}
