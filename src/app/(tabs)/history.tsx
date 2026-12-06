/**
 * Screen 6 — History (`(tabs)/history.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 14 & 15 — History (all 4 statuses / empty state)
 *
 * What to build:
 * - Call `advance_transactions()` on focus, then load user's `transactions` newest first.
 * - Render rows with `TransactionRow.tsx` + `StatusBadge.tsx` (icon + word for Pending/Processing/Successful/Failed).
 * - Mark deposits clearly with `+` and "Cheque deposit" (never colour alone).
 * - Empty state (Fig. 15): "No transfers yet" + "Send Money" button → `/(tabs)/send`.
 * - Tapping a row opens `/transaction/[id]`.
 */

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TransactionRow } from "../../components/TransactionRow";
import { supabase } from "../../lib/supabase";
import type { Transaction } from "../../types/models";

const HistoryScreen = () => {
  const [items, setItems] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    // 1. Ask the database to move Pending/Processing rows forward
    // based on how much time has passed (simulated payout engine).
    await supabase.rpc("advance_transactions");

    // 2. Read the (now up-to-date) list, newest first.
    const { data, error } = await supabase
      .from("transactions")
      .select("*") // can be nnarrowed later after we know  the actual database structure 
      .order("created_at", { ascending: false });

    if (error) {
      setStatus("error");
      return;
    }
    setItems((data ?? []) as Transaction[]);
    setStatus("ready");
  }, []);

  // Runs every time the tab is focused, so statuses are fresh when you return.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const retry = () => {
    setStatus("loading");
    load();
  };

   return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
      </View>

      {status === "loading" ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0F766E" accessibilityLabel="Loading history" />
        </View>
      ) : status === "error" ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={28} color="#B3261E" />
          <Text style={styles.errorText}>
            We couldn&apos;t load your history. Check your connection and try again.
          </Text>
          <Pressable onPress={retry} accessibilityRole="button" style={styles.outlineButton}>
            <Text style={styles.outlineButtonText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(t) => t.id}
          contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.list}
          refreshing={refreshing}
          onRefresh={onRefresh}
          renderItem={({ item }) => (
            <TransactionRow
              transaction={item}
              onPress={() =>
                router.push({ pathname: "/transaction/[id]", params: { id: item.id } })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>No transfers yet</Text>
              <Text style={styles.emptyBody}>
                Your transfers and cheque deposits will show up here.
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/send")}
                accessibilityRole="button"
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Send Money</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

export default HistoryScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F8FA" },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: "700", color: "#10212B" },
  list: { paddingHorizontal: 20, paddingBottom: 24, gap: 8 },
  emptyContainer: { flexGrow: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
  },
  errorText: { fontSize: 16, color: "#B3261E", textAlign: "center" },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: "#10212B" },
  emptyBody: { fontSize: 16, color: "#52626D", textAlign: "center" },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  outlineButton: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  outlineButtonText: { color: "#0F766E", fontSize: 16, fontWeight: "600" },
});