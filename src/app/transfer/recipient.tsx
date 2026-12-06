/**
 * Screen 8 — Choose Recipient (`transfer/recipient.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Step 2 of 3: shows only recipients who live in the country chosen on the Send screen.
 */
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
import RecipientRow from "../../components/RecipientRow";
import { useTransfer } from "../../context/TransferContext";
import { supabase } from "../../lib/supabase";
import { RECEIVE_COUNTRY_NAMES } from "../../schemas/recipientSchema";
import type { Recipient } from "../../types/models";

export default function ChooseRecipientScreen() {
  const { draft, setDraft } = useTransfer();
  const corridor = draft.corridor;
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!corridor) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const { data, error: loadError } = await supabase
      .from("recipients")
      .select("*")
      .eq("country", corridor.receive_country)
      .order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setRecipients(data as Recipient[]);
    setLoading(false);
  }, [corridor]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!corridor || draft.sendAmount === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Start from Send</Text>
        <Text style={styles.description}>
          Choose the countries and the amount first.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => router.replace("/(tabs)/send")}
        >
          <Text style={styles.buttonText}>Go to Send</Text>
        </Pressable>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>⚠ {error}</Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const country = RECEIVE_COUNTRY_NAMES[corridor.receive_country];

  if (recipients.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>No recipients in {country}</Text>
        <Text style={styles.description}>
          Add the person you want to send money to.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => router.push("/recipient/new")}
        >
          <Text style={styles.buttonText}>Add a recipient</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Send to {country}</Text>
      <FlatList
        data={recipients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipientRow
            recipient={item}
            onPress={() => {
              setDraft((d) => ({ ...d, recipientId: item.id }));
              router.push("/transfer/review");
            }}
          />
        )}
      />
      <Pressable
        style={styles.button}
        onPress={() => router.push("/recipient/new")}
      >
        <Text style={styles.buttonText}>+ Add new recipient</Text>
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
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#10212B",
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: "#52626D",
    textAlign: "center",
    marginBottom: 12,
  },
  error: { color: "#B3261E", fontSize: 14 },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    marginTop: 12,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
