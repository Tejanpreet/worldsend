/**
 * Screen 3 — Wallet (`(tabs)/index.tsx`)
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Mock-up: Figure 4 — Wallet
 *
 * What to build:
 * - Call `advance_transactions()` on focus so completed deposits and failed transfer refunds appear immediately.
 * - Display simulated banner (`SimulatedBanner.tsx`) and user's simulated balances (CAD, USD, GBP via `BalanceCard.tsx`).
 * - "Add Money" button → `/deposit/cheque`.
 * - "Send Money" button → `/(tabs)/send`.
 * - Show latest 3 transactions; tapping a row opens `/transaction/[id]`.
 */

import { StyleSheet, Text, View } from "react-native";

export default function WalletScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 3: Wallet</Text>
      <Text style={styles.owner}>Owner: Member 1 (Fig. 4)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
