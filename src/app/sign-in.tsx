/**
 * Screen 1 — Sign In (`sign-in.tsx`)
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Mock-up: Figure 2 — Sign In
 *
 * What to build:
 * - Form built with React Hook Form + Zod (`authSchemas.ts`), custom error messages.
 * - Visible labels above Email and Password inputs (`FormField.tsx`).
 * - Sign in via Supabase Auth (`supabase.auth.signInWithPassword`).
 * - Link to `sign-up` ("Create an account").
 * - Prototype notice banner at bottom ("Prototype for a course project — no real payments").
 */

import { StyleSheet, Text, View } from "react-native";

export default function SignInScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 1: Sign In</Text>
      <Text style={styles.owner}>Owner: Member 1 (Fig. 2)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
