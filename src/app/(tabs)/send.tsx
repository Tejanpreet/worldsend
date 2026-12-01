/**
 * Screen 4 — Send (`(tabs)/send.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-ups: Figures 5 & 6 — Send (valid amount + amount above balance)
 *
 * What to build:
 * - Call `advance_transactions()` and reload wallet balances + `corridors` on focus.
 * - Read `worldsend:last-countries` from AsyncStorage on open (default to user's `home_country` → `"PH"` if empty).
 * - Country pickers (`CountryPicker.tsx`) for From (`CA`/`US`/`GB`) and To (`PH`/`NG`/`IN`/`KE`/`MX`).
 * - Live quote computed via `quote.ts` (rate, fee, total you pay, recipient gets) + "Sample rate, for illustration only".
 * - Validate amount with `amountSchema.ts` (5.00–5,000.00, ≤ 2 decimals, `amount + fee <= balance`).
 * - Disable "Continue" while invalid; save corridor + sendAmount to `TransferContext` and push `/transfer/recipient`.
 */

import { StyleSheet, Text, View } from "react-native";

export default function SendScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 4: Send</Text>
      <Text style={styles.owner}>Owner: Member 2 (Figs. 5 & 6)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
