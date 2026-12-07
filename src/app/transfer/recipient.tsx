/**
 * Screen 8 — Choose Recipient (`transfer/recipient.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Step 2 of 3: shows only recipients who live in the country chosen on the Send screen.
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import { useTransfer } from "../../context/TransferContext";
import { supabase } from "../../lib/supabase";

type Recipient = {
  id: string;
  full_name: string;
  country: string;
};

export default function ChooseRecipientScreen() {
  const { session, loading: authLoading } = useAuth();
  const { draft, setDraft } = useTransfer();

  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRecipients() {
      if (authLoading) return;

      if (!session?.user?.id) {
        setError("Please sign in to choose a recipient.");
        setLoading(false);
        return;
      }

      if (!draft.corridor || !draft.sendAmount) {
        setError("Transfer information is missing. Please start again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Get the destination country from the selected corridor.
        const { data: corridor, error: corridorError } = await supabase
          .from("corridors")
          .select("receive_country")
          .eq("id", draft.corridor)
          .single();

        if (corridorError) throw corridorError;

        // Load only this user's recipients in the destination country.
        const { data, error: recipientError } = await supabase
          .from("recipients")
          .select("id, full_name, country")
          .eq("user_id", session.user.id)
          .eq("country", corridor.receive_country)
          .order("full_name");

        if (recipientError) throw recipientError;

        if (active) {
          setRecipients(data ?? []);
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || "Unable to load recipients.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRecipients();

    return () => {
      active = false;
    };
  }, [authLoading, session?.user?.id, draft.corridor, draft.sendAmount]);

  function handleSelectRecipient(recipient: Recipient) {
    // Preserve the corridor and amount; save the selected recipient ID.
    setDraft((current) => ({
      ...current,
      recipientId: recipient.id,
    }));

    router.push("/transfer/review");
  }

  if (authLoading || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.description}>Loading recipients...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Choose Recipient</Text>
        <Text style={styles.error}>{error}</Text>

        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Recipient</Text>

      <Text style={styles.description}>
        Select who should receive your transfer.
      </Text>

      {recipients.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Recipients Found</Text>
          <Text style={styles.description}>
            You don't have a saved recipient in the selected destination country
            yet.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/recipient/new")}
          >
            <Text style={styles.buttonText}>Add a Recipient</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={recipients}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => handleSelectRecipient(item)}
            >
              <Text style={styles.name}>{item.full_name}</Text>
              <Text style={styles.country}>Destination: {item.country}</Text>
              <Text style={styles.selectText}>Select recipient →</Text>
            </Pressable>
          )}
        />
      )}

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Go Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F5F8FA" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
    backgroundColor: "#F5F8FA",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F8FA",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#10212B",
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: "#52626D",
    marginBottom: 20,
    lineHeight: 22,
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  name: {
    fontSize: 17,
    fontWeight: "700",
    color: "#10212B",
  },
  country: {
    fontSize: 14,
    color: "#52626D",
    marginTop: 6,
  },
  selectText: {
    color: "#0066CC",
    fontWeight: "600",
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#10212B",
  },
  primaryButton: {
    backgroundColor: "#0066CC",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  backButton: {
    paddingVertical: 14,
    alignItems: "center",
  },
  backButtonText: {
    color: "#0066CC",
    fontWeight: "600",
  },
  error: {
    color: "#C62828",
    marginTop: 12,
  },
});
