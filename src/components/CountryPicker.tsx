/**
 * CountryPicker Component (`CountryPicker.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-ups: Figures 5 & 6 — Send
 *
 * Chip selector for a country + currency. Used for "From" and "To" on the Send screen.
 */
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ReceiveCountry, SendCountry } from "../types/models";

export type CountryOption<T extends string> = { value: T; label: string };

export const SEND_OPTIONS: CountryOption<SendCountry>[] = [
  { value: "CA", label: "Canada · CAD" },
  { value: "US", label: "United States · USD" },
  { value: "GB", label: "United Kingdom · GBP" },
];

export const RECEIVE_OPTIONS: CountryOption<ReceiveCountry>[] = [
  { value: "PH", label: "Philippines · PHP" },
  { value: "NG", label: "Nigeria · NGN" },
  { value: "IN", label: "India · INR" },
  { value: "KE", label: "Kenya · KES" },
  { value: "MX", label: "Mexico · MXN" },
];

export function CountryPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: CountryOption<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(o.value)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text
                style={[styles.chipText, selected && styles.chipTextSelected]}
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6, marginBottom: 14 },
  label: { color: "#10212B", fontSize: 15, fontWeight: "600" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#D5DEE4",
    backgroundColor: "#FFFFFF",
  },
  chipSelected: { borderColor: "#0F766E", backgroundColor: "#E6F4F1" },
  chipText: { color: "#10212B", fontSize: 15 },
  chipTextSelected: { color: "#0F766E", fontWeight: "700" },
});
