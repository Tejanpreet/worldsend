/**
 * Recipient Zod Schema (`recipientSchema.ts`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Reference: Section 2.4
 *
 * What to build:
 * - `recipientSchema` (shared by `recipient/new.tsx` and `recipient/[id].tsx`) with custom error messages:
 *   - `full_name`: 2–60 characters
 *   - `country`: receiving country (`PH | NG | IN | KE | MX`)
 *   - `phone`: starts with `+` and country code followed by 8–14 digits (spaces ignored)
 *   - `payout_account`: 6–34 letters or digits
 */

import { z } from "zod";
import type { ReceiveCountry } from "../types/models";

export const RECEIVE_COUNTRIES = ["PH", "NG", "IN", "KE", "MX"] as const;

export const RECEIVE_COUNTRY_NAMES: Record<ReceiveCountry, string> = {
  PH: "Philippines",
  NG: "Nigeria",
  IN: "India",
  KE: "Kenya",
  MX: "Mexico",
};

const stripSpaces = (s: string) => s.replace(/\s+/g, "");

export const recipientSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter the recipient's full name (at least 2 characters).")
    .max(60, "The name must be 60 characters or fewer."),
  country: z.enum(RECEIVE_COUNTRIES, { message: "Choose a country." }),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^\+?[1-9]\d{7,13}$/.test(stripSpaces(v)),
      "Enter the full number with country code, like +63 917 555 0142."
    ),
  payout_account: z
    .string()
    .trim()
    .refine(
      (v) => /^[A-Za-z0-9]{6,34}$/.test(stripSpaces(v)),
      "Enter 6 to 34 letters or numbers."
    ),
});

export type RecipientForm = z.infer<typeof recipientSchema>;

/** Shared by Add and Edit: the exact values sent to Supabase. */
export const  toRecipientRow = (values: RecipientForm) =>  {
  const normalizedPhone = values.phone.trim().replace(/\s+/g, " ");
  return {
    full_name: values.full_name.trim(),
    country: values.country,
    phone: normalizedPhone.startsWith("+")
      ? normalizedPhone
      : `+${normalizedPhone}`,
    payout_account: stripSpaces(values.payout_account),
  };
}
