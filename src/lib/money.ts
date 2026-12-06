/**
 * Money helpers for the send flow (`money.ts`)
 * Owner: Member 2 (Send Money Flow). Small, so it never clashes with `format.ts`.
 */
import type { Corridor } from "../types/models";

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/** "1 CAD = 41.2 PHP" */
export function formatRate(
  c: Pick<Corridor, "send_currency" | "receive_currency" | "rate">,
): string {
  const rate = c.rate.toLocaleString("en-CA", { maximumFractionDigits: 4 });
  return `1 ${c.send_currency} = ${rate} ${c.receive_currency}`;
}

/** "250", "1,250.5" -> number. Returns null unless it is a plain amount with at most 2 decimals. */
export function parseAmount(text: string): number | null {
  const t = text.replace(/,/g, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Number(t);
}
