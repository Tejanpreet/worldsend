/**
 * Screen 6 — History (`(tabs)/history.tsx`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 14 & 15 — History (all 4 statuses / empty state)
 *
 * What to build:
 * - Call `advance_transactions()` on focus, then load user's `transactions` newest first.
 * - Render rows with `TransactionRow.tsx` + `StatusBadge.tsx` (icon + word for Pending/Processing/Successful/Failed).
 * - Mark deposits clearly with `+` and "Cheque deposit" (never colour alone).
 * - Empty state (Fig. 15): "No transfers yet" + "Send Money" button → `/(tabs)/send`.
 * - Tapping a row opens `/transaction/[id]`.
 */

import { StyleSheet, Text, View } from "react-native";

export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 6: History</Text>
      <Text style={styles.owner}>Owner: Member 4 (Figs. 14 & 15)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
