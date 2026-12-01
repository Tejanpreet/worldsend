/**
 * Screen 11 — Add Recipient (`recipient/new.tsx`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 12 — Add Recipient (with field error)
 *
 * What to build:
 * - Form built with React Hook Form + Zod (`recipientSchema.ts`):
 *   full name (2–60 chars), receiving country (`PH`, `NG`, `IN`, `KE`, `MX`),
 *   phone (`+` + country code + 8–14 digits, spaces ignored), payout account (6–34 alphanumeric).
 * - Disable "Save Recipient" while invalid; show custom Zod error messages with red border/fill/icon.
 * - Insert row into `recipients` table (DB sets `user_id = auth.uid()`) and navigate back
 *   to whichever screen opened it (Recipients tab or Choose Recipient).
 */

import { StyleSheet, Text, View } from "react-native";

export default function AddRecipientScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 11: Add Recipient</Text>
      <Text style={styles.owner}>Owner: Member 4 (Fig. 12)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
