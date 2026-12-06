/**
 * RecipientFormFields Component (`RecipientRow.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi  (Recipients, History, Status Engine & Final Docs)
 * 
 *
 * What to build:
 * - shared form component + Add Recipient
 */


import { Ionicons } from "@expo/vector-icons";
import { Control, Controller } from "react-hook-form";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import {
  RECEIVE_COUNTRIES,
  RECEIVE_COUNTRY_NAMES,
  type RecipientForm,
} from "../schemas/recipientSchema";

type InputFieldProps = TextInputProps & {
  label: string;
  error?: string;
  helper?: string;
};

const InputField = ({
  label,
  error,
  helper,
  ...inputProps
}: InputFieldProps) => {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        placeholderTextColor="#52626D"
        style={[styles.input, !!error && styles.inputError]}
      />
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={16} color="#B3261E" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
};

export const RecipientFormFields = ({
  control,
}: {
  control: Control<RecipientForm>;
}) => {
  return (
    <View>
      <Controller
        control={control}
        name="full_name"
        render={({ field, fieldState }) => (
          <InputField
            label="Full name"
            placeholder="Maria Santos"
            autoCapitalize="words"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="country"
        render={({ field }) => (
          <View style={styles.field}>
            <Text style={styles.label}>Country</Text>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {RECEIVE_COUNTRIES.map((code) => {
                const selected = field.value === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => field.onChange(code)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={RECEIVE_COUNTRY_NAMES[code]}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    {selected ? (
                      <Ionicons name="checkmark" size={16} color="#0F766E" />
                    ) : null}
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {RECEIVE_COUNTRY_NAMES[code]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      />

      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <InputField
            label="Phone"
            placeholder="+63 917 555 0142"
            keyboardType="phone-pad"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            helper="Include the country code (e.g. +63 or 63)."
          />
        )}
      />

      <Controller
        control={control}
        name="payout_account"
        render={({ field, fieldState }) => (
          <InputField
            label="Payout account"
            placeholder="00428817"
            autoCapitalize="none"
            autoCorrect={false}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            helper="Bank account or mobile-wallet number."
          />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { marginBottom: 12 },
  label: { fontSize: 15, fontWeight: "600", color: "#10212B", marginBottom: 6 },
  input: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#10212B",
  },
  inputError: { borderColor: "#B3261E", backgroundColor: "#FDECEA" },
  errorRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 6,
  },
  errorText: { flex: 1, fontSize: 13, color: "#B3261E" },
  helper: { fontSize: 13, color: "#52626D", marginTop: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    backgroundColor: "#FFFFFF",
  },
  chipSelected: { borderColor: "#0F766E", backgroundColor: "#E6F4F1" },
  chipText: { fontSize: 16, color: "#10212B" },
  chipTextSelected: { color: "#0F766E", fontWeight: "600" },
});
