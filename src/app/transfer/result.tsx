/**
 * Screen 10 — Transfer Result (`transfer/result.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Shows the saved transaction (loaded by id), so the numbers are exactly what the server stored.
 * Back and swipe-back are disabled in `_layout.tsx` to prevent re-submitting.
 */
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import StatusBadge from "../../components/StatusBadge";
import { useTransfer } from "../../context/TransferContext";
import { formatMoney } from "../../lib/money";
import { supabase } from "../../lib/supabase";
import type { Transaction } from "../../types/models";

export default function TransferResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { clearDraft } = useTransfer();
  const [tx, setTx] = useState<Transaction | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    supabase
      .from("transactions")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error: loadError }) => {
        if (!active) return;
        if (loadError || !data)
          setError(loadError?.message ?? "We could not load the receipt.");
        else setTx(data as Transaction);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleDone = () => {
    clearDraft();
    router.replace("/(tabs)");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.checkmark}>✅</Text>
      <Text style={styles.title}>Transfer submitted</Text>
      <Text style={styles.subtitle}>
        Simulation complete — no real money moved.
      </Text>

      {error ? <Text style={styles.error}>⚠ {error}</Text> : null}
      {!tx && !error ? (
        <ActivityIndicator size="large" color="#0F766E" />
      ) : null}

      {tx ? (
        <View style={styles.card}>
          <Row label="Reference" value={tx.reference} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Status</Text>
            <StatusBadge status={tx.status} />
          </View>
          <Row label="To" value={tx.recipient_name ?? "Recipient"} />
          <Row
            label="Total paid"
            value={formatMoney(tx.amount + tx.fee, tx.currency)}
          />
          <Row
            label="They receive"
            value={formatMoney(
              tx.receive_amount ?? 0,
              tx.receive_currency ?? tx.currency,
            )}
            bold
          />
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={handleDone}
      >
        <Text style={styles.buttonText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    gap: 12,
    backgroundColor: "#F5F8FA",
    alignItems: "stretch",
  },
  checkmark: { fontSize: 48, textAlign: "center", marginTop: 24 },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#10212B",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#52626D",
    textAlign: "center",
    marginBottom: 8,
  },
  error: { color: "#B3261E", fontSize: 14, textAlign: "center" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    padding: 16,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  rowLabel: { color: "#52626D", fontSize: 15 },
  rowValue: {
    color: "#10212B",
    fontSize: 15,
    flexShrink: 1,
    textAlign: "right",
  },
  bold: { fontWeight: "800" },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
