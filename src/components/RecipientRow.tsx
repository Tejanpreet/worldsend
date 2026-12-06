/**
 * RecipientRow Component (`RecipientRow.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi  (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 7 & 11 — Choose Recipient / Recipients
 *
 * What to build:
 * - Row card displaying country chip (`#E6F4F1`), full name, country + phone, and chevron.
 */

import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RECEIVE_COUNTRY_NAMES } from "../schemas/recipientSchema";
import type { Recipient } from "../types/models";

type Props = { recipient: Recipient; onPress: () => void };

const RecipientRow = ({ recipient, onPress }: Props) => {
  const country = RECEIVE_COUNTRY_NAMES[recipient.country];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${recipient.full_name}, ${country}, ${recipient.phone}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.chip}>
        <Text style={styles.chipText}>{recipient.country}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{recipient.full_name}</Text>
        <Text style={styles.sub} numberOfLines={1}>{country} · {recipient.phone}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#52626D" />
    </Pressable>
  );
}

export default RecipientRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 60,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D5DEE4",
  },
  pressed: { opacity: 0.6 },
  chip: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: { color: "#0F766E", fontWeight: "700", fontSize: 13 },
  info: { flex: 1 },
  name: { color: "#10212B", fontSize: 16, fontWeight: "600" },
  sub: { color: "#52626D", fontSize: 13, marginTop: 2 },
});