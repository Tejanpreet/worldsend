/**
 * Screen 8 — Choose Recipient (`transfer/recipient.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-ups: Figures 7 & 8 — Choose Recipient (with recipients / empty state)
 *
 * What to build:
 * - Step 2 of 3 in the transfer flow (pushed on root Stack, no tab bar).
 * - Load user's recipients filtered to the chosen `receive_country` on focus (RLS enforces user ownership).
 * - Empty state (Fig. 8): message + "Add a recipient" button → `/recipient/new`.
 * - Non-empty state (Fig. 7): list recipients + "+ Add new recipient" → `/recipient/new`.
 * - Tapping a recipient saves `recipientId` in `TransferContext` and navigates to `/transfer/review`.
 */

import { StyleSheet, Text, View } from "react-native";

export default function ChooseRecipientScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 8: Choose Recipient</Text>
      <Text style={styles.owner}>Owner: Member 2 (Figs. 7 & 8)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
