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

import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export type CountryOption = {
  code: string;
  name: string;
  flag: string;
};

type CountryPickerProps = {
  label: string;
  value: string | null;
  countries: CountryOption[];
  onChange: (countryCode: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function CountryPicker({
  label,
  value,
  countries,
  onChange,
  placeholder = "Choose a country",
  disabled = false,
}: CountryPickerProps) {
  const [visible, setVisible] = useState(false);

  const selectedCountry = countries.find((country) => country.code === value);

  function selectCountry(countryCode: string) {
    onChange(countryCode);
    setVisible(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedCountry?.name ?? placeholder}`}
        disabled={disabled}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [
          styles.selector,
          disabled && styles.disabled,
          pressed && !disabled && styles.pressed,
        ]}
      >
        {selectedCountry ? (
          <View style={styles.selectedRow}>
            <Text style={styles.flag}>{selectedCountry.flag}</Text>
            <Text style={styles.selectedName}>{selectedCountry.name}</Text>
          </View>
        ) : (
          <Text style={styles.placeholder}>{placeholder}</Text>
        )}

        <Text style={styles.chevron}>⌄</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable
            style={styles.modal}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select {label}</Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close country selector"
                onPress={() => setVisible(false)}
                hitSlop={12}
              >
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {countries.map((country) => {
                const isSelected = country.code === value;

                return (
                  <Pressable
                    key={country.code}
                    onPress={() => selectCountry(country.code)}
                    style={[
                      styles.countryRow,
                      isSelected && styles.countryRowSelected,
                    ]}
                  >
                    <Text style={styles.flag}>{country.flag}</Text>
                    <Text style={styles.countryName}>{country.name}</Text>
                    {isSelected && <Text style={styles.check}>✓</Text>}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 18,
  },
  label: {
    color: "#344054",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  selector: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: "#D0D5DD",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    backgroundColor: "#F9FAFB",
  },
  selectedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flag: {
    fontSize: 22,
    marginRight: 12,
  },
  selectedName: {
    color: "#101828",
    fontSize: 15,
    fontWeight: "500",
  },
  placeholder: {
    color: "#98A2B3",
    fontSize: 15,
  },
  chevron: {
    color: "#667085",
    fontSize: 22,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(16, 24, 40, 0.48)",
    justifyContent: "center",
    padding: 22,
  },
  modal: {
    maxHeight: "75%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    color: "#101828",
    fontSize: 18,
    fontWeight: "700",
  },
  close: {
    color: "#667085",
    fontSize: 20,
    padding: 4,
  },
  countryRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EAECF0",
    paddingHorizontal: 6,
  },
  countryRowSelected: {
    backgroundColor: "#F0FDF9",
  },
  countryName: {
    flex: 1,
    color: "#344054",
    fontSize: 15,
  },
  check: {
    color: "#039855",
    fontSize: 18,
    fontWeight: "700",
  },
});
