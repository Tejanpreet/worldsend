import { Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { DepositProvider } from "../context/DepositContext";
import { TransferProvider } from "../context/TransferContext";

function Navigation() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.loadingText}>Loading your account…</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="sign-up" options={{ title: "Create account" }} />
      </Stack.Protected>

      <Stack.Protected guard={Boolean(session)}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="transfer/recipient"
          options={{ title: "Choose Recipient" }}
        />
        <Stack.Screen
          name="transfer/review"
          options={{ title: "Review Transfer" }}
        />
        <Stack.Screen
          name="transfer/result"
          options={{
            title: "Transfer Submitted",
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="recipient/new"
          options={{ title: "Add Recipient" }}
        />
        <Stack.Screen
          name="recipient/[id]"
          options={{ title: "Edit Recipient" }}
        />
        <Stack.Screen
          name="transaction/[id]"
          options={{ title: "Transaction Detail" }}
        />
        <Stack.Screen
          name="deposit/cheque"
          options={{ title: "Deposit a Cheque" }}
        />
        <Stack.Screen
          name="deposit/camera"
          options={{ presentation: "fullScreenModal", headerShown: false }}
        />
        <Stack.Screen
          name="deposit/result"
          options={{
            title: "Deposit Submitted",
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <TransferProvider>
        <DepositProvider>
          <Navigation />
        </DepositProvider>
      </TransferProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F5F8FA",
  },
  loadingText: { color: "#52626D", fontSize: 15 },
});
