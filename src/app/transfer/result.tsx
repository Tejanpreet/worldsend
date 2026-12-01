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

import { StyleSheet, Text, View } from "react-native";

export default function TransferResultScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 10: Transfer Result</Text>
      <Text style={styles.owner}>Owner: Member 2 (Fig. 10)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
