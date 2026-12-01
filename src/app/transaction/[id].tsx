/**
 * Screen 13 — Transaction Detail (`transaction/[id].tsx`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 16, 17 & 18 — Successful transfer, failed transfer w/ refund, deposit
 *
 * What to build:
 * - Call `advance_transactions()` on focus and load the transaction matching route param `id`.
 * - Show "SIMULATED transfer" or "SIMULATED deposit" banner (`SimulatedBanner.tsx`).
 * - Render transfer fields (Status, Reference, Date, To, You sent, Fee, Rate, Recipient gets)
 *   OR deposit fields (Status, Type, Reference, Date, Wallet, Amount, Fee, Cheque photos status).
 * - If transfer `status === "Failed"`, display the red refund notice box (Fig. 17).
 */

import { StyleSheet, Text, View } from "react-native";

export default function TransactionDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 13: Transaction Detail</Text>
      <Text style={styles.owner}>Owner: Member 4 (Figs. 16–18)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
