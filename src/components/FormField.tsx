import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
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
  secureTextEntry,
  ...inputProps
}: FormFieldProps) {
  // Any field created with `secureTextEntry` (passwords) gets a show/hide eye button.
  const [hidden, setHidden] = useState(true);
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          {...inputProps}
          secureTextEntry={isPassword && hidden}
          accessibilityLabel={label}
          style={[
            styles.input,
            isPassword ? styles.inputWithIcon : null,
            error ? styles.inputError : null,
            style,
          ]}
          placeholderTextColor="#73818A"
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            hitSlop={8}
            onPress={() => setHidden((h) => !h)}
            style={styles.eye}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={22}
              color="#52626D"
            />
          </Pressable>
        ) : null}
      </View>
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
  inputRow: { justifyContent: "center" },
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
  inputWithIcon: { paddingRight: 48 },
  inputError: {
    borderColor: "#B3261E",
    backgroundColor: "#FFF6F5",
  },
  eye: {
    position: "absolute",
    right: 12,
    height: 48,
    justifyContent: "center",
  },
  error: { color: "#B3261E", fontSize: 13 },
});
