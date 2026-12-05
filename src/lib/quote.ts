/**
 * Quote Calculation Helper (`quote.ts`)
 *
 * Owner: #Gaurab Sapkota -Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Reference: Sections 1.2, 2.3 & 3.3
 *
 * What to build:
 * - Export `quote(corridor: Corridor, sendAmount: number)` returning `{ fee, totalPay, receiveAmount }`.
 * - Formula: `fee = roundToCents(corridor.flat_fee + sendAmount * (corridor.percent_fee / 100))`,
 *   `totalPay = sendAmount + fee`, `receiveAmount = roundToCents(sendAmount * corridor.rate)`.
 * - Recomputed on render rather than stored in state so values never disagree.
 */

export type Corridor = {
  rate: number;
  flat_fee: number;
  percent_fee: number;
};

export type QuoteResult = {
  fee: number;
  totalPay: number;
  receiveAmount: number;
};

function roundToCents(value: number): number {
  return +value.toFixed(2);
}

export function quote(corridor: Corridor, sendAmount: number): QuoteResult {
  const fee = roundToCents(
    corridor.flat_fee + sendAmount * (corridor.percent_fee / 100),
  );

  const totalPay = roundToCents(sendAmount + fee);

  const receiveAmount = roundToCents(sendAmount * corridor.rate);

  return {
    fee,
    totalPay,
    receiveAmount,
  };
}
