/**
 * Shared TypeScript models for WorldSend (Phase 2, Section 2.2).
 *
 * Owner: Shared across all 4 team members — coordinate before changing any type here.
 */

export type SendCountry = "CA" | "US" | "GB";
export type ReceiveCountry = "PH" | "NG" | "IN" | "KE" | "MX";
export type Country = SendCountry | ReceiveCountry;
export type Currency = "CAD" | "USD" | "GBP";

export type Wallet = {
  currency: Currency;
  balance: number; // simulated
};

export type Corridor = {
  id: string;
  send_country: SendCountry;
  send_currency: Currency; // e.g. "CAD"
  receive_country: ReceiveCountry;
  receive_currency: string; // e.g. "PHP"
  rate: number; // 1 send unit = rate receive units (sample rate)
  flat_fee: number; // in the sending currency
  percent_fee: number; // 1.0 means 1%
  rate_as_of: string; // YYYY-MM-DD
};

export type Recipient = {
  id: string;
  user_id: string;
  full_name: string;
  country: ReceiveCountry;
  phone: string; // "+63 917 555 0142"
  payout_account: string; // bank or mobile-wallet number
};

export type TransactionStatus = "Pending" | "Processing" | "Successful" | "Failed";

export type Transaction = {
  id: string;
  user_id: string;
  kind: "Transfer" | "Deposit";
  currency: Currency;
  amount: number;
  fee: number; // wallet currency; 0 for deposits
  recipient_id: string | null;
  recipient_name: string | null; // transfers only
  rate: number | null;
  receive_currency: string | null;
  receive_amount: number | null; // transfers only
  front_image_path: string | null; // deposits only
  back_image_path: string | null; // deposits only
  status: TransactionStatus;
  reference: string; // e.g. "WS-48271093"
  created_at: string;
};

export type TransferDraft = {
  corridor: Corridor | null; // the rate and fee the user saw on Send
  sendAmount: number | null;
  recipientId: string | null;
};

export type DepositDraft = {
  currency: Currency;
  amount: number | null;
  frontUri: string | null; // address of the photo on the phone, until it is uploaded
  backUri: string | null;
};
