/**
 * Screen 14 — Deposit Cheque (`deposit/cheque.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Phase 2 Mock-ups: Figures 20 & 21 — Deposit Cheque (before photos / both photos taken)
 *
 * What to build:
 * - Call `advance_transactions()` and load wallet balances on focus.
 * - Banner: "SIMULATED — use a sample cheque only. Nothing is really deposited."
 * - Wallet selector (`CAD`, `USD`, `GBP`) and Cheque amount input writing straight into `DepositContext`.
 * - Front & Back `ChequeSlot` components opening `/deposit/camera?side=front` or `?side=back`.
 * - Validate with `depositSchema.ts` (1.00–2,000.00, ≤ 2 decimals, both photos present).
 * - Disable "Deposit (simulated)" while invalid or submitting; handle upload failure retry message
 *   ("We couldn't upload the photos. Check your connection and try again.") keeping draft intact.
 * - Clear `DepositContext` draft if leaving back to Wallet; navigate to `/deposit/result` on submit.
 */

import { StyleSheet, Text, View } from "react-native";

export default function DepositChequeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 14: Deposit Cheque</Text>
      <Text style={styles.owner}>Owner: Member 3 — Ryan Dezall (Figs. 20 & 21)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
