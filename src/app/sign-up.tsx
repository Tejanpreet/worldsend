/**
 * Screen 2 — Sign Up (`sign-up.tsx`)
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Mock-up: Figure 3 — Sign Up (with validation error)
 *
 * What to build:
 * - Form with React Hook Form + Zod (`authSchemas.ts`): full name (2–60 chars), valid email,
 *   password (≥ 8 chars), confirm password match, home country (`CA`, `US`, `GB`).
 * - Disable "Create Account" while form has errors; display custom error messages.
 * - Pass `full_name` and `home_country` in `supabase.auth.signUp` metadata for the DB trigger.
 * - Handle the case where `signUp` returns no session (e.g. email confirmation required).
 */

import { StyleSheet, Text, View } from "react-native";

export default function SignUpScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 2: Sign Up</Text>
      <Text style={styles.owner}>Owner: Member 1 (Fig. 3)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#F5F8FA" },
  title: { fontSize: 20, fontWeight: "700", color: "#10212B", marginBottom: 6 },
  owner: { fontSize: 14, color: "#52626D" },
});
