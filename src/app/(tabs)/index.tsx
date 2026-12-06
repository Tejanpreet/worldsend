import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BalanceCard } from "../../components/BalanceCard";
import { SimulatedBanner } from "../../components/SimulatedBanner";
import { TransactionRow } from "../../components/TransactionRow";
import { useAuth } from "../../context/AuthContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import type { Transaction, Wallet } from "../../types/models";

export default function WalletScreen() {
  const { session } = useAuth();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadWallet = useCallback(async () => {
    if (!session?.user || !isSupabaseConfigured) {
      setErrorMessage("Set up your Supabase URL and publishable key first.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    // Member 4 supplies this RPC. Refresh the transaction statuses before reading.
    await supabase.rpc("advance_transactions");

    const [walletResult, transactionResult] = await Promise.all([
      supabase.from("wallets").select("currency, balance").order("currency"),
      supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

    if (walletResult.error) {
      setErrorMessage(walletResult.error.message);
    } else {
      setWallets(walletResult.data as Wallet[]);
    }

    if (transactionResult.error) {
      setErrorMessage(transactionResult.error.message);
    } else {
      setTransactions(transactionResult.data as Transaction[]);
    }

    setLoading(false);
  }, [session?.user.id]);

  useFocusEffect(
    useCallback(() => {
      loadWallet();
    }, [loadWallet]),
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Wallet</Text>
      <SimulatedBanner />
      <BalanceCard wallets={wallets} />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/deposit/cheque")}
          style={styles.primaryButton}
        >
          <Text style={styles.buttonText}>＋ Add Money</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)/send")}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>➤ Send Money</Text>
        </Pressable>
      </View>

      <View style={styles.headingRow}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        <Pressable onPress={() => router.push("/(tabs)/history")}>
          <Text style={styles.link}>View all</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator color="#0F766E" style={styles.loader} />
      ) : errorMessage ? (
        <Text style={styles.error}>{errorMessage}</Text>
      ) : transactions.length === 0 ? (
        <Text style={styles.empty}>Your recent activity will appear here.</Text>
      ) : (
        transactions.map((transaction) => (
          <Pressable
            key={transaction.id}
            onPress={() => router.push(`/transaction/${transaction.id}`)}
          >
            <TransactionRow transaction={transaction} />
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, backgroundColor: "#F5F8FA", flexGrow: 1 },
  title: { color: "#10212B", fontSize: 26, fontWeight: "700" },
  actions: { gap: 10, marginVertical: 12 },
  primaryButton: {
    minHeight: 50,
    backgroundColor: "#0F766E",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  secondaryButton: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#0F766E",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  secondaryText: { color: "#0F766E", fontWeight: "700", fontSize: 16 },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: { color: "#10212B", fontSize: 18, fontWeight: "700" },
  link: { color: "#0F766E", fontWeight: "700" },
  loader: { marginTop: 24 },
  error: { color: "#B3261E", paddingVertical: 12 },
  empty: { color: "#52626D", paddingVertical: 16 },
});
