import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function FormField({
  label,
  error,
  style,
  ...inputProps
}: FormFieldProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        style={[styles.input, error ? styles.inputError : null, style]}
        placeholderTextColor="#73818A"
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          ⚠ {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6, marginBottom: 14 },
  label: { color: "#10212B", fontSize: 15, fontWeight: "600" },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#AAB7BF",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    color: "#10212B",
    fontSize: 16,
  },
  inputError: {
    borderColor: "#B3261E",
    backgroundColor: "#FFF6F5",
  },
  error: { color: "#B3261E", fontSize: 13 },
});
