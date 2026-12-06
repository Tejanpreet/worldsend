/**
 * Screen 14 — Deposit Cheque (`deposit/cheque.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Sections 1.5, 1.6, 2.3, 2.4, 3.5, 4.2, B.1, B.2 & Figures 20, 21
 *
 * Allows the user to pick a wallet (`CAD | USD | GBP`), type a cheque amount
 * (`1.00` to `2,000.00`), capture or select front & back sample cheque photos
 * via `deposit/camera.tsx`, validate everything with `depositSchema.ts`, upload
 * photos + call `deposit_cheque()` via `upload.ts`, and handle failed-upload retries.
 */

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChequeSlot, type ChequeSide } from "@/components/ChequeSlot";
import { useDeposit } from "@/context/DepositContext";
import * as supabaseModule from "@/lib/supabase";
import {
  ChequeUploadError,
  submitChequeDeposit,
  UPLOAD_FAILED_MESSAGE,
} from "@/lib/upload";
import { validateDeposit } from "@/schemas/depositSchema";
import type { Currency, Wallet } from "@/types/models";

const WALLET_OPTIONS: { currency: Currency; label: string; prefix: string }[] = [
  { currency: "CAD", label: "Canada · CAD", prefix: "CA$" },
  { currency: "USD", label: "United States · USD", prefix: "US$" },
  { currency: "GBP", label: "United Kingdom · GBP", prefix: "£" },
];

type SupabaseReadClient = {
  rpc: (fn: string) => PromiseLike<{ error: { message: string } | null }>;
  from: (table: string) => {
    select: (
      columns: string
    ) => PromiseLike<{ data: Wallet[] | null; error: { message: string } | null }>;
  };
};

export default function DepositChequeScreen() {
  const router = useRouter();
  const { draft, setDraft, clearDraft } = useDeposit();

  const [amountText, setAmountText] = useState<string>(() =>
    draft.amount !== null ? draft.amount.toFixed(2) : ""
  );
  const [amountTouched, setAmountTouched] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingDepositId, setPendingDepositId] = useState<string | undefined>(
    undefined
  );

  // Skip clearing the draft on unmount when navigating forward to Deposit Result.
  const navigatedToResultRef = useRef(false);

  // Sync local input text if draft.amount was reset externally (e.g. clearDraft).
  useEffect(() => {
    if (draft.amount === null && amountText !== "") {
      // Keep raw typing like "12." while user edits, only clear when whole draft is empty.
      if (!draft.frontUri && !draft.backUri && !amountTouched) {
        setAmountText("");
      }
    }
  }, [draft.amount, draft.frontUri, draft.backUri, amountText, amountTouched]);

  // Discard the deposit draft when leaving Deposit Cheque back to Wallet (Section 1.6).
  // Pushing Scan Cheque keeps this screen mounted; navigating to Deposit Result sets the ref.
  useEffect(() => {
    return () => {
      if (!navigatedToResultRef.current) {
        clearDraft();
      }
    };
  }, [clearDraft]);

  // Advance any aged deposits/transfers and reload wallet balances on focus (Section 3.5).
  useFocusEffect(
    useCallback(() => {
      const client = (supabaseModule as { supabase?: SupabaseReadClient })
        .supabase;
      if (!client) {
        return;
      }

      let active = true;
      (async () => {
        try {
          await client.rpc("advance_transactions");
          const { data } = await client
            .from("wallets")
            .select("currency, balance");
          if (active && Array.isArray(data)) {
            setWallets(data);
          }
        } catch {
          // Ignore focus refresh errors so offline retry still works.
        }
      })();

      return () => {
        active = false;
      };
    }, [])
  );

  const validation = useMemo(
    () =>
      validateDeposit({
        currency: draft.currency,
        amountText,
        frontUri: draft.frontUri,
        backUri: draft.backUri,
      }),
    [draft.currency, amountText, draft.frontUri, draft.backUri]
  );

  const selectedWalletOption =
    WALLET_OPTIONS.find((item) => item.currency === draft.currency) ??
    WALLET_OPTIONS[0];
  const currentWallet = wallets.find((w) => w.currency === draft.currency);

  const handleSelectCurrency = (currency: Currency) => {
    setDraft({ currency });
    setSubmitError(null);
  };

  const handleAmountChange = (text: string) => {
    setAmountText(text);
    setAmountTouched(true);
    setSubmitError(null);

    const trimmed = text.trim();
    const numeric = Number(trimmed);
    if (trimmed !== "" && Number.isFinite(numeric)) {
      setDraft({ amount: numeric });
    } else {
      setDraft({ amount: null });
    }
  };

  const handleOpenCamera = (side: ChequeSide) => {
    setSubmitError(null);
    router.push({
      pathname: "/deposit/camera",
      params: { side },
    });
  };

  const handleSubmit = async () => {
    setAmountTouched(true);
    if (
      !validation.valid ||
      validation.amountNumber === null ||
      !draft.frontUri ||
      !draft.backUri ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const transaction = await submitChequeDeposit({
        currency: draft.currency,
        amount: validation.amountNumber,
        frontUri: draft.frontUri,
        backUri: draft.backUri,
        depositId: pendingDepositId,
      });

      navigatedToResultRef.current = true;
      router.replace({
        pathname: "/deposit/result",
        params: {
          reference: transaction.reference,
          currency: transaction.currency,
          amount: String(transaction.amount),
        },
      });
    } catch (error) {
      if (error instanceof ChequeUploadError) {
        setPendingDepositId(error.depositId);
        setSubmitError(UPLOAD_FAILED_MESSAGE);
      } else if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError(UPLOAD_FAILED_MESSAGE);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasBothPhotos = Boolean(draft.frontUri && draft.backUri);
  const showAmountError = amountTouched && Boolean(validation.errors.amount);
  const canSubmit = validation.valid && !submitting;

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>Deposit a cheque</Text>

          <View style={styles.simulatedBanner}>
            <Text style={styles.simulatedBannerText}>
              ⓘ SIMULATED — use a sample cheque only. Nothing is really
              deposited.
            </Text>
          </View>

          {/* Wallet selector */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.fieldLabel}>Deposit into</Text>
              {currentWallet && (
                <Text style={styles.balanceHint}>
                  Available: {selectedWalletOption.prefix}
                  {Number(currentWallet.balance).toLocaleString("en-CA", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              )}
            </View>

            <View style={styles.walletRow}>
              {WALLET_OPTIONS.map((option) => {
                const selected = option.currency === draft.currency;
                return (
                  <Pressable
                    key={option.currency}
                    onPress={() => handleSelectCurrency(option.currency)}
                    disabled={submitting}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[
                      styles.walletPill,
                      selected && styles.walletPillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.walletPillText,
                        selected && styles.walletPillTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {validation.errors.currency && (
              <Text style={styles.errorLine}>
                ⓘ {validation.errors.currency}
              </Text>
            )}
          </View>

          {/* Cheque amount input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              Cheque amount ({draft.currency})
            </Text>
            <TextInput
              value={amountText}
              onChangeText={handleAmountChange}
              onBlur={() => setAmountTouched(true)}
              placeholder="0.00"
              placeholderTextColor="#52626D"
              keyboardType="decimal-pad"
              editable={!submitting}
              accessibilityLabel={`Cheque amount in ${draft.currency}`}
              style={[styles.amountInput, showAmountError && styles.inputError]}
            />
            {showAmountError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorLine}>
                  ⓘ {validation.errors.amount}
                </Text>
              </View>
            ) : (
              <Text style={styles.helperText}>
                Type the amount written on the cheque.
              </Text>
            )}
          </View>

          {/* Front & Back photo slots */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Photos of the cheque</Text>
            <View style={styles.slotsRow}>
              <ChequeSlot
                side="front"
                uri={draft.frontUri}
                onPress={() => handleOpenCamera("front")}
                disabled={submitting}
              />
              <ChequeSlot
                side="back"
                uri={draft.backUri}
                onPress={() => handleOpenCamera("back")}
                disabled={submitting}
              />
            </View>

            {hasBothPhotos ? (
              <Text style={styles.helperText}>
                Funds are added to your wallet when the deposit is Successful.
              </Text>
            ) : (
              <View style={styles.photosNoticeGroup}>
                <Text style={styles.helperText}>
                  We use your camera only to photograph the cheque.
                </Text>
                {validation.errors.photos && (
                  <Text style={styles.errorLine}>
                    ⓘ {validation.errors.photos}
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Upload / Submit error banner (Situation 10) */}
          {submitError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorLine}>ⓘ {submitError}</Text>
            </View>
          )}

          {/* Submit button */}
          <Pressable
            onPress={handleSubmit}
            disabled={!canSubmit}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSubmit, busy: submitting }}
            style={({ pressed }) => [
              styles.submitButton,
              !canSubmit && styles.submitButtonDisabled,
              pressed && canSubmit && styles.submitButtonPressed,
            ]}
          >
            {submitting ? (
              <View style={styles.submittingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Uploading photos...</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>Deposit (simulated)</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 14,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#10212B",
  },
  simulatedBanner: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  simulatedBannerText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7C4A03",
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#10212B",
  },
  balanceHint: {
    fontSize: 13,
    color: "#52626D",
    fontWeight: "600",
  },
  walletRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  walletPill: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  walletPillSelected: {
    borderColor: "#0F766E",
    backgroundColor: "#E6F4F1",
  },
  walletPillText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#52626D",
  },
  walletPillTextSelected: {
    color: "#0F766E",
  },
  amountInput: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#10212B",
  },
  inputError: {
    borderColor: "#B3261E",
    backgroundColor: "#FDECEC",
  },
  helperText: {
    fontSize: 13,
    color: "#52626D",
    lineHeight: 18,
  },
  slotsRow: {
    flexDirection: "row",
    gap: 12,
  },
  photosNoticeGroup: {
    gap: 4,
  },
  errorBox: {
    backgroundColor: "#FDECEC",
    borderColor: "#B3261E",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  errorLine: {
    fontSize: 13,
    fontWeight: "600",
    color: "#B3261E",
    lineHeight: 18,
  },
  submitButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.45,
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submittingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
