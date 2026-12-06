/**
 * Screen 9 — Review Transfer (`transfer/review.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Step 3 of 3. "Send Money (simulated)" calls the Supabase RPC `send_transfer`,
 * which checks everything again on the server and takes amount + fee from the wallet.
 */
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SimulatedBanner } from "../../components/SimulatedBanner";
import { useTransfer } from "../../context/TransferContext";
import { saveLastCountries } from "../../lib/lastCountries";
import { formatMoney, formatRate } from "../../lib/money";
import { quote } from "../../lib/quote";
import { supabase } from "../../lib/supabase";
import { RECEIVE_COUNTRY_NAMES } from "../../schemas/recipientSchema";
import type { Recipient, Transaction } from "../../types/models";

export default function ReviewTransferScreen() {
  const { draft } = useTransfer();
  const { corridor, sendAmount, recipientId } = draft;
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const sending = useRef(false); // blocks a second tap before React re-renders

  const load = useCallback(async () => {
    if (!corridor || !recipientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    const [recipientResult, walletResult] = await Promise.all([
      supabase.from("recipients").select("*").eq("id", recipientId).single(),
      supabase
        .from("wallets")
        .select("balance")
        .eq("currency", corridor.send_currency)
        .single(),
    ]);
    const failure = recipientResult.error ?? walletResult.error;
    if (failure) setLoadError(failure.message);
    else {
      setRecipient(recipientResult.data as Recipient);
      setBalance((walletResult.data as { balance: number }).balance);
    }
    setLoading(false);
  }, [corridor, recipientId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!corridor || sendAmount === null || !recipientId) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Nothing to review</Text>
        <Pressable
          style={styles.button}
          onPress={() => router.replace("/(tabs)/send")}
        >
          <Text style={styles.buttonText}>Start from Send</Text>
        </Pressable>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    );
  }

  if (loadError || !recipient || balance === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          ⚠ {loadError || "We could not load this transfer."}
        </Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const q = quote(corridor, sendAmount);
  const balanceAfter = +(balance - q.totalPay).toFixed(2);
  const cur = corridor.send_currency;

  const handleSend = async () => {
    if (sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const { data, error } = await supabase.rpc("send_transfer", {
        p_corridor_id: corridor.id,
        p_recipient_id: recipientId,
        p_send_amount: sendAmount,
      });
      if (error || !data) {
        throw new Error(
          error?.message ||
            "We could not submit your transfer. Please try again.",
        );
      }
      await saveLastCountries({
        from: corridor.send_country,
        to: corridor.receive_country,
      });
      router.replace({
        pathname: "/transfer/result",
        params: { id: (data as Transaction).id },
      });
    } catch (e) {
      setSubmitError(
        e instanceof Error ? e.message : "We could not submit your transfer.",
      );
      sending.current = false;
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <SimulatedBanner text="SIMULATION — no real money will move." />
      <Text style={styles.title}>Review transfer</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recipient</Text>
        <Row label="Name" value={recipient.full_name} />
        <Row label="Country" value={RECEIVE_COUNTRY_NAMES[recipient.country]} />
        <Row label="Account" value={recipient.payout_account} />
      </View>

      <View style={styles.card}>
        <Row label="You send" value={formatMoney(sendAmount, cur)} />
        <Row label="Fee" value={formatMoney(q.fee, cur)} />
        <Row label="Total you pay" value={formatMoney(q.totalPay, cur)} bold />
        <Row label="Rate" value={formatRate(corridor)} />
        <Row
          label="They receive"
          value={formatMoney(q.receiveAmount, corridor.receive_currency)}
          bold
        />
        <Row label="Balance after" value={formatMoney(balanceAfter, cur)} />
        <Text style={styles.note}>
          Sample rate, for illustration only · as of {corridor.rate_as_of}
        </Text>
      </View>

      {submitError ? <Text style={styles.error}>⚠ {submitError}</Text> : null}

      <Pressable
        accessibilityRole="button"
        disabled={submitting}
        onPress={handleSend}
        style={[styles.button, submitting && styles.buttonDisabled]}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Send Money (simulated)</Text>
        )}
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
  container: { flex: 1, backgroundColor: "#F5F8FA" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
    backgroundColor: "#F5F8FA",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#10212B",
    marginVertical: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    padding: 16,
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#10212B" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  rowLabel: { color: "#52626D", fontSize: 15 },
  rowValue: {
    color: "#10212B",
    fontSize: 15,
    flexShrink: 1,
    textAlign: "right",
  },
  bold: { fontWeight: "800" },
  note: { color: "#52626D", fontSize: 12, marginTop: 4 },
  error: { color: "#B3261E", fontSize: 14, marginBottom: 12 },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonDisabled: { backgroundColor: "#9DB8B5" },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
