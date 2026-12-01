/**
 * Screen 5 — Recipients (`(tabs)/recipients.tsx`)
 *
 * Owner: Member 4 (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 11 — Recipients
 *
 * What to build:
 * - Fetch all user's recipients from Supabase on focus (RLS filters by owner automatically; never filter in JS).
 * - Header "+ Add" button → `/recipient/new`.
 * - Render rows with `RecipientRow.tsx`; tapping a row opens `/recipient/[id]`.
 * - Handle loading, error, and empty states locally.
 */

import { StyleSheet, Text, View } from "react-native";

export default function RecipientsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 5: Recipients</Text>
      <Text style={styles.owner}>Owner: Member 4 (Fig. 11)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
