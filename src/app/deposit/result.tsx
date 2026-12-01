/**
 * Screen 16 — Deposit Result (`deposit/result.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Phase 2 Mock-up: Figure 25 — Deposit Result
 *
 * What to build:
 * - Back button and swipe-back gesture disabled (prevents double-submitting deposit).
 * - Display confirmation check, "Simulation complete — no real money was deposited.",
 *   Reference (e.g. WS-48310077), Status (Pending), Wallet, Amount, and "Added to wallet: When Successful".
 * - "Done" button clears `DepositContext` draft and navigates back to Wallet (`/(tabs)`).
 */

import { StyleSheet, Text, View } from "react-native";

export default function DepositResultScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 16: Deposit Result</Text>
      <Text style={styles.owner}>Owner: Member 3 — Ryan Dezall (Fig. 25)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
