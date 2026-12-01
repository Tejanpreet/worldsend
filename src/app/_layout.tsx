/**
 * Root Stack Layout — Navigation Root.
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Reference: Sections 1.2, 1.4, 1.5, 1.6 & 2.1
 *
 * What to build:
 * - Wrap the entire app in AuthProvider (`src/context/AuthContext.tsx`).
 * - Show a loading screen while the saved session is being restored (never flash Sign In on launch).
 * - Use `<Stack.Protected guard={!session}>` for `sign-in` and `sign-up`.
 * - Use `<Stack.Protected guard={!!session}>` for `(tabs)` and all signed-in routes,
 *   wrapped in `TransferProvider` and `DepositProvider`.
 * - Keep screen options for:
 *   - `(tabs)`: `headerShown: false`
 *   - `deposit/camera`: `presentation: "fullScreenModal", headerShown: false`
 *   - `deposit/result`: `headerBackVisible: false, gestureEnabled: false`
 *   - `transfer/result`: `headerBackVisible: false, gestureEnabled: false`
 */

import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="sign-in" options={{ title: "Sign In", headerShown: false }} />
      <Stack.Screen name="sign-up" options={{ title: "Sign Up" }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="transfer/recipient" options={{ title: "Choose Recipient" }} />
      <Stack.Screen name="transfer/review" options={{ title: "Review Transfer" }} />
      <Stack.Screen
        name="transfer/result"
        options={{
          title: "Transfer Submitted",
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="recipient/new" options={{ title: "Add Recipient" }} />
      <Stack.Screen name="recipient/[id]" options={{ title: "Edit Recipient" }} />
      <Stack.Screen name="transaction/[id]" options={{ title: "Transaction Detail" }} />
      <Stack.Screen name="deposit/cheque" options={{ title: "Deposit a Cheque" }} />
      <Stack.Screen
        name="deposit/camera"
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="deposit/result"
        options={{
          title: "Deposit Submitted",
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
    </Stack>
  );
}
