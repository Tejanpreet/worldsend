/**
 * TransferContext — Shared Transfer Draft State.
 *
 * Owner: #Gaurab Sapkota -Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Reference: Sections 2.1 & 2.2
 *
 * What to build:
 * - Provide `{ draft, setDraft, clearDraft }` typed with `TransferDraft` (`src/types/models.ts`).
 * - Initial state: `{ corridor: null, sendAmount: null, recipientId: null }`.
 * - Wrap signed-in screens in `src/app/_layout.tsx`.
 * - Cleared when tapping "Done" on `transfer/result.tsx`.
 */

import React, { createContext, ReactNode, useContext, useState } from "react";

export type TransferDraft = {
  corridor: string | null;
  sendAmount: number | null;
  recipientId: string | null;
};

type TransferContextType = {
  draft: TransferDraft;
  setDraft: React.Dispatch<React.SetStateAction<TransferDraft>>;
  clearDraft: () => void;
};

const initialDraft: TransferDraft = {
  corridor: null,
  sendAmount: null,
  recipientId: null,
};

const TransferContext = createContext<TransferContextType | undefined>(
  undefined,
);

export function TransferProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(initialDraft);

  const clearDraft = () => {
    setDraft(initialDraft);
  };

  return (
    <TransferContext.Provider
      value={{
        draft,
        setDraft,
        clearDraft,
      }}
    >
      {children}
    </TransferContext.Provider>
  );
}

export function useTransfer() {
  const context = useContext(TransferContext);

  if (!context) {
    throw new Error("useTransfer must be used inside TransferProvider");
  }

  return context;
}
