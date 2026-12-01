/**
 * Screen 15 — Scan Cheque (`deposit/camera.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Phase 2 Mock-ups: Figures 22, 23 & 24 — Live camera, photo check, camera refused
 *
 * What to build:
 * - Full-screen modal (`presentation: "fullScreenModal"`, header hidden) accepting param `side=front|back`.
 * - Implement all permission & fallback situations from Phase 2 Section 4.2:
 *   - `unknown` → request camera permission on open (`granted` / `denied`).
 *   - `granted` → live `expo-camera` view with cheque frame, "Hold the cheque inside the frame.",
 *     capture button (`accessibilityLabel="Take photo"`), and "Choose from photo library" fallback.
 *   - Captured photo preview (`{ uri }` in local state) → "Check the photo" with "Retake" and "Use Photo"
 *     (writes URI into `DepositContext` and closes modal).
 *   - `denied` → "Camera is off" screen with "Open Settings" (`Linking.openSettings()`) and
 *     "Choose from photo library" (`expo-image-picker`), re-checking permission on focus.
 *   - `unavailable` → "We couldn't start the camera." with "Choose from photo library".
 *   - `✕` close button returns to `deposit/cheque` without altering `DepositContext`.
 */

import { StyleSheet, Text, View } from "react-native";

export default function ScanChequeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Screen 15: Scan Cheque</Text>
      <Text style={styles.owner}>Owner: Member 3 — Ryan Dezall (Figs. 22–24)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "#0B1418" },
  title: { fontSize: 20, fontWeight: "700", color: "#FFFFFF", marginBottom: 6 },
  owner: { fontSize: 14, color: "#D5DEE4" },
});
