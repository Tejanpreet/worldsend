/**
 
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 
 */
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

type Recipient = {
  id: string;
  name: string;
  country: string;
  account: string;
};

export default function ChooseRecipientScreen() {
  const [recipients] = useState<Recipient[]>([
    {
      id: "1",
      name: "John Sharma",
      country: "India",
      account: "****1234",
    },
    {
      id: "2",
      name: "Priya Patel",
      country: "India",
      account: "****5678",
    },
    {
      id: "3",
      name: "Ahmed Khan",
      country: "Pakistan",
      account: "****9012",
    },
  ]);

  if (recipients.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No Recipients Found</Text>

        <Text style={styles.description}>Add a recipient to continue.</Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/recipient/new")}
        >
          <Text style={styles.buttonText}>Add a Recipient</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Recipient</Text>

      <FlatList
        data={recipients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push("/transfer/review")}
          >
            <Text style={styles.name}>{item.name}</Text>

            <Text style={styles.country}>{item.country}</Text>

            <Text style={styles.account}>{item.account}</Text>
          </Pressable>
        )}
      />

      <Pressable
        style={styles.primaryButton}
        onPress={() => router.push("/recipient/new")}
      >
        <Text style={styles.buttonText}>+ Add New Recipient</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F5F8FA",
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#10212B",
    marginBottom: 20,
  },

  description: {
    fontSize: 16,
    color: "#52626D",
    textAlign: "center",
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#10212B",
  },

  country: {
    fontSize: 14,
    color: "#52626D",
    marginTop: 4,
  },

  account: {
    fontSize: 13,
    color: "#7A8B96",
    marginTop: 4,
  },

  primaryButton: {
    backgroundColor: "#0066CC",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
