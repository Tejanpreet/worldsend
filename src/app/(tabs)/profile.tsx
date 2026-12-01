/**
 * Screen 7 — Profile (`(tabs)/profile.tsx`)
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Mock-up: Figure 19 — Profile
 *
 * What to build:
 * - Display user's initials avatar, email, and read-only Home Country.
 * - Editable Full Name form using React Hook Form + Zod (`profileSchema.ts`, 2–60 chars) + "Save Changes".
 * - "Sign Out" button calling `AuthContext.signOut()` (Stack.Protected swaps back to Sign In).
 * - Footer note: "All balances in WorldSend are simulated."
 */

import { StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 7: Profile</Text>
      <Text style={styles.owner}>Owner: Member 1 (Fig. 19)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
