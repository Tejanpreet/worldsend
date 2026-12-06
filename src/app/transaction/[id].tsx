/**
 * Screen 13 — Transaction Detail (`transaction/[id].tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 16, 17 & 18 — Successful transfer, failed transfer w/ refund, deposit
 *
 * What to build:
 * - Call `advance_transactions()` on focus and load the transaction matching route param `id`.
 * - Show "SIMULATED transfer" or "SIMULATED deposit" banner (`SimulatedBanner.tsx`).
 * - Render transfer fields (Status, Reference, Date, To, You sent, Fee, Rate, Recipient gets)
 *   OR deposit fields (Status, Type, Reference, Date, Wallet, Amount, Fee, Cheque photos status).
 * - If transfer `status === "Failed"`, display the red refund notice box (Fig. 17).
 */

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import StatusBadge from "../../components/StatusBadge";
import { supabase } from "../../lib/supabase";
import type { Transaction } from "../../types/models";

{
  /**optional columns for the receiving side. If your table names them
    differently (or doesn't have them), the rows below show "—".*/
}

type TransactionDetail = Transaction & {
  receive_amount?: number | string | null;
  receive_currency?: string | null;
  rate?: number | string | null;
};

const SYMBOL: Record<string, string> = { CAD: "CA$", USD: "US$", GBP: "£" };

const money = (
  value: number | string | null | undefined,
  currency?: string | null,
) => {
  if (value === null || value === undefined || value === "") return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  const prefix = currency ? (SYMBOL[currency] ?? `${currency} `) : "";
  return `${prefix}${n.toFixed(2)}`;
};

const longDate = (iso: string) => {
  return new Date(iso).toLocaleString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const leave = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/(tabs)/history");
  }
};

const TransactionDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [transaction, setTransaction] = useState<TransactionDetail | null>(
    null,
  );
  const [status, setStatus] = useState<
    "loading" | "ready" | "missing" | "error"
  >("loading");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    // Move Pending/Processing rows forward before reading this one.
    await supabase.rpc("advance_transactions");

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      setStatus("error");
    } else if (!data) {
      setStatus("missing");
    } else {
      setTransaction(data as TransactionDetail);
      setStatus("ready");
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#0F766E"
          accessibilityLabel="Loading transaction"
        />
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={28} color="#B3261E" />
        <Text style={styles.errorText}>
          We couldn&apos;t load this transaction. Check your connection and try
          again.
        </Text>
        <Pressable
          onPress={() => {
            setStatus("loading");
            load();
          }}
          accessibilityRole="button"
          style={styles.outlineButton}
        >
          <Text style={styles.outlineButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (status === "missing" || !transaction) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>This transaction wasn&apos;t found.</Text>
        <Pressable
          onPress={leave}
          accessibilityRole="button"
          style={styles.outlineButton}
        >
          <Text style={styles.outlineButtonText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const isDeposit = transaction.kind === "Deposit";
  const total = Number(transaction.amount) + Number(transaction.fee);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Simulated banner */}
      <View style={styles.banner} accessibilityRole="alert">
        <Ionicons name="information-circle-outline" size={18} color="#7C4A03" />
        <Text style={styles.bannerText}>
          {isDeposit ? "SIMULATED deposit" : "SIMULATED transfer"}
        </Text>
      </View>

      <View style={styles.card}>
        <Row
          label="Status"
          value={<StatusBadge status={transaction.status} />}
        />
        {isDeposit ? <Row label="Type" value="Cheque deposit" /> : null}
        <Row label="Reference" value={transaction.reference} />
        <Row label="Date" value={longDate(transaction.created_at)} />

        {isDeposit ? (
          <>
            <Row label="Wallet" value={`${transaction.currency} wallet`} />
            <Row
              label="Amount"
              value={money(transaction.amount, transaction.currency)}
            />
            <Row
              label="Fee"
              value={money(transaction.fee, transaction.currency)}
            />
            <Row
              label="Cheque photos"
              value="Front and back on file"
              hint="Private to your account"
              last
            />
          </>
        ) : (
          <>
            <Row
              label="To"
              value={transaction.recipient_name ?? "Deleted recipient"}
            />
            <Row
              label="You sent"
              value={money(transaction.amount, transaction.currency)}
            />
            <Row
              label="Fee"
              value={money(transaction.fee, transaction.currency)}
            />
            <Row
              label="Rate (sample)"
              value={
                transaction.rate != null
                  ? String(Number(transaction.rate))
                  : "—"
              }
            />
            <Row
              label="Recipient gets"
              value={money(
                transaction.receive_amount,
                transaction.receive_currency,
              )}
              last
            />
          </>
        )}
      </View>

      {/* Failure notices: icon + text, never colour alone */}
      {transaction.status === "Failed" ? (
        <View style={styles.failBox}>
          <Ionicons name="alert-circle-outline" size={20} color="#B3261E" />
          <Text style={styles.failText}>
            {isDeposit
              ? "Simulated failure. The cheque was rejected. Nothing was added to your wallet."
              : `Simulated failure. The payout account was rejected. ${money(
                  total,
                  transaction.currency,
                )} was returned to your simulated balance.`}
          </Text>
        </View>
      ) : null}

      {/* Footer note by status */}
      <Text style={styles.footer}>
        {transaction.status === "Successful"
          ? isDeposit
            ? `Credited to your ${transaction.currency} simulated wallet. No real money moved.`
            : "Delivered in this simulation. No real money moved."
          : transaction.status === "Failed"
            ? "No real money moved."
            : "This simulation updates on its own. Pull down to refresh the status."}
      </Text>
    </ScrollView>
  );
};

const Row = ({
  label,
  value,
  hint,
  last,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  last?: boolean;
}) => {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowValueWrap}>
        {typeof value === "string" ? (
          <Text style={styles.rowValue}>{value}</Text>
        ) : (
          value
        )}
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
    </View>
  );
};

export default TransactionDetailScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
    backgroundColor: "#F5F8FA",
  },
  errorText: { fontSize: 16, color: "#B3261E", textAlign: "center" },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FEF3C7",
    marginBottom: 16,
  },
  bannerText: { fontSize: 13, fontWeight: "700", color: "#7C4A03" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#D5DEE4",
  },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: { fontSize: 15, fontWeight: "600", color: "#52626D" },
  rowValueWrap: { flex: 1, alignItems: "flex-end" },
  rowValue: { fontSize: 16, color: "#10212B", textAlign: "right" },
  rowHint: { fontSize: 13, color: "#52626D", marginTop: 2, textAlign: "right" },
  failBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FDECEA",
    borderWidth: 1,
    borderColor: "#B3261E",
    marginTop: 16,
  },
  failText: { flex: 1, fontSize: 13, color: "#B3261E" },
  footer: {
    fontSize: 13,
    color: "#52626D",
    textAlign: "center",
    marginTop: 16,
  },
  outlineButton: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  outlineButtonText: { color: "#0F766E", fontSize: 16, fontWeight: "600" },
});
