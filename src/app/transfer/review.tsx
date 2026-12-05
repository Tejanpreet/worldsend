/**
 * Screen 9 — Review Transfer (`transfer/review.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-up: Figure 9 — Review Transfer
 *
 * What to build:
 * - Step 3 of 3 in the transfer flow (no tab bar).
 * - Show "SIMULATION — no real money will move" banner, recipient summary, send amount, fee,
 *   total you pay, sample rate, recipient gets, and "Balance after".
 * - Track local `submitting` and `submitError` states to prevent double-taps.
 * - On "Send Money (simulated)", call Supabase RPC `send_transfer(corridor_id, recipient_id, send_amount)`.
 * - On success, save `worldsend:last-countries` to AsyncStorage and navigate to `/transfer/result`
 *   using the returned transaction row's figures and reference.
 */

import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function ReviewTransferScreen() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const transfer = {
    recipient: "John Sharma",
    sendAmount: 100,
    currency: "CAD",
    fee: 4.99,
    rate: 60.8,
    receiveCurrency: "INR",
    balance: 1000,
  };

  const total = transfer.sendAmount + transfer.fee;
  const receiveAmount = transfer.sendAmount * transfer.rate;
  const balanceAfter = transfer.balance - total;

  const handleSend = async () => {
    try {
      setSubmitting(true);
      setSubmitError("");

      await new Promise((resolve) => setTimeout(resolve, 1500));

      router.push("/transfer/result");
    } catch (error) {
      setSubmitError("Unable to submit transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20 }}
    >
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          SIMULATION — no real money will move
        </Text>
      </View>

      <Text style={styles.title}>Review Transfer</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recipient</Text>

        <Text>{transfer.recipient}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.row}>
          Send Amount: CAD ${transfer.sendAmount.toFixed(2)}
        </Text>

        <Text style={styles.row}>Fee: CAD ${transfer.fee.toFixed(2)}</Text>

        <Text style={styles.row}>Total You Pay: CAD ${total.toFixed(2)}</Text>

        <Text style={styles.row}>
          Exchange Rate: 1 CAD = {transfer.rate} INR
        </Text>

        <Text style={styles.row}>
          Recipient Gets: INR {receiveAmount.toFixed(2)}
        </Text>

        <Text style={styles.row}>
          Balance After: CAD ${balanceAfter.toFixed(2)}
        </Text>
      </View>

      {submitError.length > 0 && (
        <Text style={styles.error}>{submitError}</Text>
      )}

      <Pressable
        disabled={submitting}
        style={[
          styles.button,
          submitting && {
            opacity: 0.6,
          },
        ]}
        onPress={handleSend}
      >
        <Text style={styles.buttonText}>
          {submitting ? "Submitting..." : "Send Money (Simulated)"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FA",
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
    fontWeight: "700",
    color: "#10212B",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 8,
  },

  row: {
    fontSize: 15,
    marginBottom: 8,
    color: "#10212B",
  },

  button: {
    backgroundColor: "#0066CC",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  error: {
    color: "red",
    marginBottom: 10,
  },
});
