/**
 * Screen 5 — Recipients (`(tabs)/recipients.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 11 — Recipients
 *
 * What to build:
 * - Fetch all user's recipients from Supabase on focus (RLS filters by owner automatically; never filter in JS).
 * - Header "+ Add" button → `/recipient/new`.
 * - Render rows with `RecipientRow.tsx`; tapping a row opens `/recipient/[id]`.
 * - Handle loading, error, and empty states locally.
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
import RecipientRow from "../../components/RecipientRow";
import { supabase } from "../../lib/supabase";
import type { Recipient } from "../../types/models";

const RecipientsScreen = () => {
  const [recipients, setRecipients] = useState<Recipient[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  {
    /**
     * Reload every time the tab comes into focus, so a recipient added or
     * deleted on another screen shows up straight away.
     **/
  }

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        // No user filter here: RLS returns only the signed-in user's rows.
        const { data, error: err } = await supabase
          .from("recipients")
          .select("id, user_id, full_name, country, phone, payout_account")
          .order("created_at", { ascending: true });
        if (!active) return;
        if (err) {
          setError(
            "We couldn't load your recipients. Check your connection and try again.",
          );
        } else {
          setError(null);
          setRecipients((data ?? []) as Recipient[]);
        }
      })();
      return () => {
        active = false;
      };
    }, [attempt]),
  );

  const retry = () => {
    setError(null);
    setRecipients(null);
    setAttempt((n) => n + 1);
  };

  const goAdd = () => router.push("/recipient/new");

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Recipients</Text>
          <Text style={styles.subtitle}>People you can send to.</Text>
        </View>
        <Pressable
          onPress={goAdd}
          accessibilityRole="button"
          accessibilityLabel="Add recipient"
          style={styles.addButton}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>
      {/**conditional body parts inclluding errors , null recipients and if neither condition is applicable */}
      if (error)
      {
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={28} color="#B3261E" />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            onPress={retry}
            accessibilityRole="button"
            style={styles.outlineButton}
          >
            <Text style={styles.outlineButtonText}>Try again</Text>
          </Pressable>
        </View>
      }
      else if (recipients === null)
      {
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#0F766E"
            accessibilityLabel="Loading recipients"
          />
        </View>
      }
      else
      {
        <FlatList
          data={recipients ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <RecipientRow
              recipient={item}
              onPress={() =>
                router.push({
                  pathname: "/recipient/[id]",
                  params: { id: item.id },
                })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <View style={styles.emptyIcon}>
                <Ionicons name="people-outline" size={28} color="#0F766E" />
              </View>
              <Text style={styles.emptyTitle}>No recipients yet</Text>
              <Text style={styles.emptyText}>
                Add someone you send money to.
              </Text>
              <Pressable
                onPress={goAdd}
                accessibilityRole="button"
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Add a recipient</Text>
              </Pressable>
            </View>
          }
        />
      }
    </SafeAreaView>
  );
};

export default RecipientsScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F8FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerText: { flex: 1 },
  title: { fontSize: 28, fontWeight: "700", color: "#10212B" },
  subtitle: { fontSize: 13, color: "#52626D", marginTop: 2 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#0F766E",
  },
  addButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  list: { paddingHorizontal: 20, flexGrow: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: "#10212B" },
  emptyText: {
    fontSize: 13,
    color: "#52626D",
    textAlign: "center",
    marginBottom: 12,
  },
  primaryButton: {
    alignSelf: "stretch",
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  errorText: { fontSize: 16, color: "#B3261E", textAlign: "center" },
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
