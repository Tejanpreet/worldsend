/**
 * Cheque Photo Upload Helper (`upload.ts`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Sections 1.2, 3.1, 3.3, 3.4, 3.5 & 4.2 (Situation 10)
 *
 * Exports:
 * - `UPLOAD_FAILED_MESSAGE`: exact error shown on `deposit/cheque.tsx` when photo upload fails.
 * - `ChequeUploadError`: Error carrying `depositId` so retries overwrite the same paths.
 * - `generateDepositId()`: generates a UUID v4 via `expo-crypto`.
 * - `deleteCachedPhotos(uris)`: best-effort cleanup of local cached cheque photos after upload.
 * - `submitChequeDeposit(params)`: uploads front & back JPEGs to private `cheques` bucket
 *   (`<user_id>/<deposit_id>-front.jpg` & `-back.jpg` with `upsert: true`), calls
 *   `deposit_cheque(deposit_id, currency, amount, front_path, back_path)`, cleans cache,
 *   and returns the inserted `Transaction`.
 */

import * as Crypto from "expo-crypto";
import { File, Paths } from "expo-file-system";
import * as supabaseModule from "@/lib/supabase";
import type { Currency, Transaction } from "@/types/models";

export const UPLOAD_FAILED_MESSAGE =
  "We couldn't upload the photos. Check your connection and try again.";

/** Structural client interface matching `@supabase/supabase-js` without blocking before Member 1 exports `supabase`. */
export type SupabaseDepositClient = {
  auth: {
    getUser: () => Promise<{
      data: { user: { id: string } | null };
      error: { message: string } | null;
    }>;
  };
  storage: {
    from: (bucket: string) => {
      upload: (
        path: string,
        fileBody: ArrayBuffer,
        fileOptions?: { contentType?: string; upsert?: boolean }
      ) => Promise<{ data: { path: string } | null; error: { message: string } | null }>;
    };
  };
  rpc: (
    fn: string,
    args: {
      deposit_id: string;
      currency: Currency;
      amount: number;
      front_path: string;
      back_path: string;
    }
  ) => PromiseLike<{ data: Transaction | null; error: { message: string } | null }>;
};

export class ChequeUploadError extends Error {
  readonly depositId: string;

  constructor(message: string, depositId: string) {
    super(message);
    this.name = "ChequeUploadError";
    this.depositId = depositId;
  }
}

export type SubmitChequeDepositParams = {
  currency: Currency;
  amount: number;
  frontUri: string;
  backUri: string;
  /** Reuse a previous failed attempt's depositId so `upsert: true` overwrites partial files. */
  depositId?: string;
};

export function generateDepositId(): string {
  return Crypto.randomUUID();
}

function getSupabaseClient(): SupabaseDepositClient {
  const client = (supabaseModule as { supabase?: SupabaseDepositClient })
    .supabase;
  if (!client) {
    throw new Error(
      "Supabase is not configured yet. Ask Member 1 to finish src/lib/supabase.ts."
    );
  }
  return client;
}

async function readPhotoBytes(uri: string): Promise<ArrayBuffer> {
  try {
    const file = new File(uri);
    return await file.arrayBuffer();
  } catch {
    const response = await fetch(uri);
    return await response.arrayBuffer();
  }
}

/** Deletes local cheque photos that live inside the app's cache directory (best effort). */
export async function deleteCachedPhotos(
  uris: (string | null | undefined)[]
): Promise<void> {
  let cachePrefix = "";
  try {
    cachePrefix = Paths.cache.uri;
  } catch {
    cachePrefix = "";
  }

  for (const uri of uris) {
    if (!uri || !cachePrefix || !uri.startsWith(cachePrefix)) {
      continue;
    }
    try {
      const file = new File(uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Cache cleanup is best-effort and must not fail a submitted deposit.
    }
  }
}

/**
 * Uploads both cheque photos to the private `cheques` bucket and calls `deposit_cheque`.
 * Throws `ChequeUploadError` with `UPLOAD_FAILED_MESSAGE` if photo upload fails so the
 * caller keeps the draft intact and can retry with the same `depositId`.
 */
export async function submitChequeDeposit(
  params: SubmitChequeDepositParams
): Promise<Transaction> {
  const supabase = getSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in again before submitting a deposit.");
  }

  const depositId = params.depositId ?? generateDepositId();
  const frontPath = `${user.id}/${depositId}-front.jpg`;
  const backPath = `${user.id}/${depositId}-back.jpg`;

  try {
    const [frontBytes, backBytes] = await Promise.all([
      readPhotoBytes(params.frontUri),
      readPhotoBytes(params.backUri),
    ]);

    const storageBucket = supabase.storage.from("cheques");

    const { error: frontError } = await storageBucket.upload(
      frontPath,
      frontBytes,
      { contentType: "image/jpeg", upsert: true }
    );
    if (frontError) {
      throw new ChequeUploadError(UPLOAD_FAILED_MESSAGE, depositId);
    }

    const { error: backError } = await storageBucket.upload(
      backPath,
      backBytes,
      { contentType: "image/jpeg", upsert: true }
    );
    if (backError) {
      throw new ChequeUploadError(UPLOAD_FAILED_MESSAGE, depositId);
    }
  } catch (error) {
    if (error instanceof ChequeUploadError) {
      throw error;
    }
    throw new ChequeUploadError(UPLOAD_FAILED_MESSAGE, depositId);
  }

  const { data, error: rpcError } = await supabase.rpc("deposit_cheque", {
    deposit_id: depositId,
    currency: params.currency,
    amount: params.amount,
    front_path: frontPath,
    back_path: backPath,
  });

  if (rpcError || !data) {
    throw new Error(
      rpcError?.message || "We couldn't submit your deposit. Please try again."
    );
  }

  await deleteCachedPhotos([params.frontUri, params.backUri]);
  return data;
}
