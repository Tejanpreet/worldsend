/**
 * DepositContext — Shared Cheque Deposit Draft State.
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete (ready to wrap signed-in routes with <DepositProvider> in _layout.tsx)
 * Phase 2 Reference: Sections 2.1 & 2.2
 *
 * Exports:
 * - `DepositProvider`: manages shared `draft` state (`currency`, `amount`, `frontUri`, `backUri`),
 *   merges partial updates via `setDraft(patch)`, and resets via `clearDraft()`.
 * - `useDeposit()`: hook for `deposit/cheque.tsx`, `deposit/camera.tsx`, and `deposit/result.tsx`.
 * - `DepositContext` & `INITIAL_DEPOSIT_DRAFT`.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DepositDraft } from "@/types/models";

export const INITIAL_DEPOSIT_DRAFT: DepositDraft = {
  currency: "CAD",
  amount: null,
  frontUri: null,
  backUri: null,
};

export type DepositContextValue = {
  draft: DepositDraft;
  setDraft: (patch: Partial<DepositDraft>) => void;
  clearDraft: () => void;
};

export const DepositContext = createContext<DepositContextValue | null>(null);

export function DepositProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState<DepositDraft>(INITIAL_DEPOSIT_DRAFT);

  // Merge partial updates functionally so camera and form writes never clobber each other.
  const setDraft = useCallback((patch: Partial<DepositDraft>) => {
    setDraftState((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearDraft = useCallback(() => {
    setDraftState(INITIAL_DEPOSIT_DRAFT);
  }, []);

  const value = useMemo<DepositContextValue>(
    () => ({ draft, setDraft, clearDraft }),
    [draft, setDraft, clearDraft]
  );

  return (
    <DepositContext.Provider value={value}>{children}</DepositContext.Provider>
  );
}

/** Returns the shared deposit draft and updaters; throws if used outside `DepositProvider`. */
export function useDeposit(): DepositContextValue {
  const context = useContext(DepositContext);
  if (!context) {
    throw new Error("useDeposit must be used inside a DepositProvider.");
  }
  return context;
}
