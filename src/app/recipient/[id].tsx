/**
 * Screen 12 — Edit Recipient (`recipient/[id].tsx`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 13 — Edit Recipient
 *
 * What to build:
 * - Load the recipient matching route param `id` from Supabase.
 * - Pre-fill React Hook Form + Zod (`recipientSchema.ts`) with "Save Changes".
 * - "Delete Recipient" button (Error red `#B3261E`) deletes from `recipients`
 *   (note: `transactions.recipient_id` uses `on delete set null`, preserving transfer history).
 */

import { StyleSheet, Text, View } from "react-native";

export default function EditRecipientScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 12: Edit Recipient</Text>
      <Text style={styles.owner}>Owner: Member 4 (Fig. 13)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
