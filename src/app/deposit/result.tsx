/**
 * Screen 16 — Deposit Result (`deposit/result.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Sections 1.5, 1.6, B.1, B.2 & Figure 25
 *
 * Shows the submitted cheque deposit confirmation with reference number,
 * `Pending` status badge, target wallet, and deposited amount.
 * Disables both the iOS swipe/header back (via `_layout.tsx`) and Android
 * hardware back button so the user cannot submit the same deposit twice.
 * "Done" clears `DepositContext` and returns to Wallet (`/(tabs)`).
 */

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDeposit } from "@/context/DepositContext";
import type { Currency } from "@/types/models";

const WALLET_LABELS: Record<Currency, string> = {
  CAD: "Canada · CAD",
  USD: "United States · USD",
  GBP: "United Kingdom · GBP",
};

const CURRENCY_PREFIX: Record<Currency, string> = {
  CAD: "CA$",
  USD: "US$",
  GBP: "£",
};

function parseCurrency(value: string | undefined, fallback: Currency): Currency {
  if (value === "CAD" || value === "USD" || value === "GBP") {
    return value;
  }
  return fallback;
}

function formatAmount(currency: Currency, amount: number): string {
  const formatted = amount.toLocaleString("en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${CURRENCY_PREFIX[currency]}${formatted}`;
}

export default function DepositResultScreen() {
  const router = useRouter();
  const { draft, clearDraft } = useDeposit();
  const params = useLocalSearchParams<{
    reference?: string;
    currency?: string;
    amount?: string;
  }>();

  // Disable Android hardware back so a submitted deposit cannot be re-submitted.
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );
    return () => subscription.remove();
  }, []);

  const reference =
    typeof params.reference === "string" && params.reference.trim().length > 0
      ? params.reference
      : "WS-00000000";
  const currency = parseCurrency(params.currency, draft.currency);
  const parsedParamAmount = Number(params.amount);
  const amount =
    Number.isFinite(parsedParamAmount) && parsedParamAmount > 0
      ? parsedParamAmount
      : (draft.amount ?? 0);

  const handleDone = () => {
    clearDraft();
    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBlock}>
          <View style={styles.successCircle}>
            <Text style={styles.successCheck}>✓</Text>
          </View>
          <Text style={styles.heading}>Deposit submitted</Text>
          <Text style={styles.subheading}>
            Simulation complete — no real money was deposited.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Reference</Text>
            <Text style={styles.rowValue}>{reference}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Status</Text>
            <View style={styles.pendingPill}>
              <Text style={styles.pendingPillText}>⏱ Pending</Text>
            </View>
          </View>
          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Wallet</Text>
            <Text style={styles.rowValue}>{WALLET_LABELS[currency]}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Amount</Text>
            <Text style={styles.rowValue}>{formatAmount(currency, amount)}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Added to wallet</Text>
            <Text style={styles.rowValue}>When Successful</Text>
          </View>
        </View>

        <Pressable
          onPress={handleDone}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.doneButton,
            pressed && styles.doneButtonPressed,
          ]}
        >
          <Text style={styles.doneButtonText}>Done</Text>
        </Pressable>

        <Text style={styles.footerNote}>
          Track it in History. Takes about 90 seconds in this simulation.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  heroBlock: {
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E8F5EC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  successCheck: {
    fontSize: 30,
    fontWeight: "700",
    color: "#15803D",
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#10212B",
    textAlign: "center",
  },
  subheading: {
    fontSize: 13,
    color: "#52626D",
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  rowLabel: {
    fontSize: 15,
    color: "#52626D",
  },
  rowValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#10212B",
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#D5DEE4",
  },
  pendingPill: {
    backgroundColor: "#FEF3C7",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pendingPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7C4A03",
  },
  doneButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  doneButtonPressed: {
    opacity: 0.9,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  footerNote: {
    fontSize: 13,
    color: "#52626D",
    textAlign: "center",
  },
});
