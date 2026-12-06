/**
 * Screen 10 — Transfer Result (`transfer/result.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-up: Figure 10 — Transfer Result
 *
 * What to build:
 * - Back button and swipe-back gesture disabled (prevents re-submitting transfer).
 * - Show confirmation check, "Simulation complete — no real money moved.", Reference (e.g. WS-48271093),
 *   Status (Pending), To, Total paid, and Recipient gets.
 * - "Done" button calls `TransferContext.clearDraft()` and resets/navigates back to Wallet (`/(tabs)`).
 */

import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function TransferResultScreen() {
  const transfer = {
    reference: "WS-48271093",
    status: "Pending",
    recipient: "John Sharma",
    totalPaid: "104.99",
    recipientGets: "6080.00 INR",
  };

  const handleDone = () => {
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.checkmark}>✅</Text>

      <Text style={styles.title}>Transfer Submitted</Text>

      <Text style={styles.subtitle}>
        Simulation complete — no real money moved.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Reference</Text>
        <Text style={styles.value}>{transfer.reference}</Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.status}>{transfer.status}</Text>

        <Text style={styles.label}>To</Text>
        <Text style={styles.value}>{transfer.recipient}</Text>

        <Text style={styles.label}>Total Paid</Text>
        <Text style={styles.value}>CAD ${transfer.totalPaid}</Text>

        <Text style={styles.label}>Recipient Gets</Text>
        <Text style={styles.value}>{transfer.recipientGets}</Text>
      </View>

      <Pressable style={styles.button} onPress={handleDone}>
        <Text style={styles.buttonText}>Done</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F5F8FA",
  },

  checkmark: {
    fontSize: 70,
    textAlign: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: "#10212B",
  },

  subtitle: {
    fontSize: 14,
    color: "#52626D",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },

  label: {
    fontSize: 13,
    color: "#52626D",
    marginTop: 10,
  },

  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#10212B",
    marginTop: 4,
  },

  status: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FF9800",
    marginTop: 4,
  },

  button: {
    backgroundColor: "#0066CC",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
