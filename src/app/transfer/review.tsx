/**
 * Screen 9 — Review Transfer (`transfer/review.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Step 3 of 3. "Send Money (simulated)" calls the Supabase RPC `send_transfer`,
 * which checks everything again on the server and takes amount + fee from the wallet.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import { useTransfer } from "../../context/TransferContext";
import { quote } from "../../lib/quote";
import { supabase } from "../../lib/supabase";

type TransferDetails = {
  corridor: any;
  recipient: any;
  walletBalance: number;
  fee: number;
  totalPay: number;
  receiveAmount: number;
};

export default function ReviewTransferScreen() {
  const { session, loading: authLoading } = useAuth();
  const { draft } = useTransfer();

  const [details, setDetails] = useState<TransferDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const sending = useRef(false); // blocks a second tap before React re-renders

  const loadDetails = useCallback(async () => {
    if (authLoading) return;

    if (!session?.user?.id) {
      setSubmitError("Please sign in before sending a transfer.");
      setLoadingDetails(false);
      return;
    }

    if (!draft.corridor || !draft.recipientId || !draft.sendAmount) {
      setSubmitError(
        "Transfer information is missing. Please start the transfer again.",
      );
      setLoadingDetails(false);
      return;
    }

    try {
      setLoadingDetails(true);
      setSubmitError("");

      // Load the selected transfer corridor.
      const { data: corridor, error: corridorError } = await supabase
        .from("corridors")
        .select(
          "id, send_country, send_currency, receive_country, receive_currency, rate, flat_fee, percent_fee",
        )
        .eq("id", draft.corridor)
        .single();

      if (corridorError) throw corridorError;

      // Load the recipient belonging to the signed-in user.
      const { data: recipient, error: recipientError } = await supabase
        .from("recipients")
        .select("id, user_id, full_name, country, phone, payout_account")
        .eq("id", draft.recipientId)
        .eq("user_id", session.user.id)
        .single();

      if (recipientError) throw recipientError;

      // Load the wallet matching the corridor's send currency.
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("user_id, currency, balance")
        .eq("user_id", session.user.id)
        .eq("currency", corridor.send_currency)
        .single();

      if (walletError) throw walletError;

      const amount = Number(draft.sendAmount);
      const walletBalance = Number(wallet.balance);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Enter a valid transfer amount.");
      }

      const calculated = quote(corridor, amount);

      setDetails({
        corridor,
        recipient,
        walletBalance,
        fee: calculated.fee,
        totalPay: calculated.totalPay,
        receiveAmount: calculated.receiveAmount,
      });
    } catch (error: any) {
      setSubmitError(error?.message || "Unable to load transfer details.");
      setDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  }, [
    authLoading,
    session?.user?.id,
    draft.corridor,
    draft.recipientId,
    draft.sendAmount,
  ]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleSend = async () => {
    if (submitting || !details || !session?.user?.id) return;

    try {
      setSubmitting(true);
      setSubmitError("");

      const amount = Number(draft.sendAmount);

      // This RPC deducts the wallet balance and inserts the transaction
      // together in the database. Do not update the wallet separately here.
      const { data, error } = await supabase.rpc("send_transfer", {
        p_corridor_id: details.corridor.id,
        p_recipient_id: details.recipient.id,
        p_send_amount: amount,
      });

      if (error) {
        throw new Error(error.message);
      }

      // A successful RPC should return the inserted transaction row.
      const transaction: any = Array.isArray(data) ? data[0] : data;

      if (!transaction?.id || !transaction?.reference) {
        throw new Error(
          "The transfer response did not contain a transaction reference. Check Supabase before trying again.",
        );
      }

      // Remember the last selected countries.
      // A local-storage failure must not turn a successful transfer into a failure.
      try {
        await AsyncStorage.setItem(
          "worldsend:last-countries",
          JSON.stringify({
            sendCountry: details.corridor.send_country,
            receiveCountry: details.corridor.receive_country,
          }),
        );
      } catch (storageError) {
        console.warn("Could not save last selected countries:", storageError);
      }

      // Navigate using the actual transaction returned by Supabase.
      router.replace({
        pathname: "/transfer/result",
        params: {
          id: String(transaction.id),
          reference: String(transaction.reference),
          kind: String(transaction.kind ?? "Transfer"),
          currency: String(
            transaction.currency ?? details.corridor.send_currency,
          ),
          amount: String(transaction.amount ?? amount),
          fee: String(transaction.fee ?? details.fee),
          recipientName: String(
            transaction.recipient_name ?? details.recipient.full_name,
          ),
          rate: String(transaction.rate ?? details.corridor.rate),
          receiveCurrency: String(
            transaction.receive_currency ?? details.corridor.receive_currency,
          ),
          receiveAmount: String(
            transaction.receive_amount ?? details.receiveAmount,
          ),
          status: String(transaction.status ?? "Pending"),
          createdAt: String(transaction.created_at ?? ""),
        },
      });
    } catch (error: any) {
      setSubmitError(error?.message || "Unable to submit transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingDetails) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.loadingText}>Loading transfer details...</Text>
      </View>
    );
  }

  if (!details) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Review Transfer</Text>
          <Text style={styles.error}>
            {submitError || "Unable to load transfer details."}
          </Text>

          <Pressable style={styles.button} onPress={loadDetails}>
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>

          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const amount = Number(draft.sendAmount);
  const balanceAfter = details.walletBalance - details.totalPay;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          SIMULATION — no real money will move
        </Text>
      </View>

      <Text style={styles.title}>Review Transfer</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recipient</Text>
        <Text style={styles.recipientName}>{details.recipient.full_name}</Text>
        <Text style={styles.muted}>{details.recipient.country}</Text>
        {details.recipient.phone ? (
          <Text style={styles.muted}>{details.recipient.phone}</Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Transfer Summary</Text>

        <SummaryRow
          label="Send Amount"
          value={`${details.corridor.send_currency} ${amount.toFixed(2)}`}
        />

        <SummaryRow
          label="Fee"
          value={`${details.corridor.send_currency} ${details.fee.toFixed(2)}`}
        />

        <View style={styles.separator} />

        <SummaryRow
          label="Total You Pay"
          value={`${details.corridor.send_currency} ${details.totalPay.toFixed(2)}`}
          strong
        />

        <SummaryRow
          label="Exchange Rate"
          value={`1 ${details.corridor.send_currency} = ${Number(
            details.corridor.rate,
          )} ${details.corridor.receive_currency}`}
        />

        <SummaryRow
          label="Recipient Gets"
          value={`${details.corridor.receive_currency} ${details.receiveAmount.toFixed(2)}`}
          strong
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Wallet Balance</Text>

        <SummaryRow
          label="Current Balance"
          value={`${details.corridor.send_currency} ${details.walletBalance.toFixed(2)}`}
        />

        <SummaryRow
          label="After Transfer"
          value={`${details.corridor.send_currency} ${balanceAfter.toFixed(2)}`}
          strong
        />
      </View>

      {submitError ? <Text style={styles.error}>{submitError}</Text> : null}

      <Pressable
        accessibilityRole="button"
        disabled={submitting}
        style={[styles.button, submitting && styles.buttonDisabled]}
        onPress={handleSend}
        style={[styles.button, submitting && styles.buttonDisabled]}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Send Money (simulated)</Text>
        )}
      </Pressable>

      <Pressable
        disabled={submitting}
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>Go Back</Text>
      </Pressable>
    </ScrollView>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.rowLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong]}>{value}</Text>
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
  content: {
    padding: 20,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F8FA",
  },
  loadingText: {
    marginTop: 12,
    color: "#52616B",
  },
  banner: {
    backgroundColor: "#FFF4CC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  bannerText: {
    color: "#8A6D00",
    fontWeight: "600",
    textAlign: "center",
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#10212B",
    marginBottom: 12,
  },
  recipientName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#10212B",
  },
  muted: {
    color: "#687780",
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    color: "#52616B",
  },
  rowValue: {
    flex: 1,
    fontSize: 15,
    color: "#10212B",
    textAlign: "right",
  },
  strong: {
    fontWeight: "700",
    color: "#10212B",
  },
  separator: {
    height: 1,
    backgroundColor: "#E5EAED",
    marginVertical: 8,
  },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  backButton: {
    paddingVertical: 14,
    alignItems: "center",
  },
  backButtonText: {
    color: "#0066CC",
    fontSize: 15,
    fontWeight: "600",
  },
  error: {
    color: "#C62828",
    marginBottom: 12,
  },
  buttonDisabled: { backgroundColor: "#9DB8B5" },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
