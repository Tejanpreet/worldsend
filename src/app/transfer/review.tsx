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

import { StyleSheet, Text, View } from "react-native";

export default function ReviewTransferScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 9: Review Transfer</Text>
      <Text style={styles.owner}>Owner: Member 2 (Fig. 9)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
