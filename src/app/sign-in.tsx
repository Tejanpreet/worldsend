import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FormField } from "../components/FormField";
import { SimulatedBanner } from "../components/SimulatedBanner";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import {
  signUpSchema,
  type SignUpInput,
  type SignUpValues,
} from "../schemas/authSchemas";

export default function SignInScreen() {
  const [serverError, setServerError] = useState("");
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignUpInput, unknown, SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      confirm_password: "",
      home_country: "",
    },
  });

  const submit = async (values: SignUpValues) => {
    setServerError("");
    if (!isSupabaseConfigured) {
      setServerError("Add your Supabase URL and publishable key to .env.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) setServerError(error.message);
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>WorldSend</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Sign in to view your simulated wallet.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <FormField
              label="Email"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <FormField
              label="Password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry
              autoComplete="password"
            />
          )}
        />

        {serverError ? (
          <Text style={styles.serverError}>{serverError}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => {
            void handleSubmit(submit)();
          }}
          style={[styles.button, isSubmitting && styles.disabled]}
        >
          <Text style={styles.buttonText}>
            {isSubmitting ? "Signing in…" : "Sign In"}
          </Text>
        </Pressable>

        <View style={styles.signupRow}>
          <Text style={styles.body}>New to WorldSend? </Text>
          <Link href="/sign-up" style={styles.link}>
            Create an account
          </Link>
        </View>

        <SimulatedBanner text="Prototype for a course project — no real payments." />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  brand: {
    color: "#0F766E",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 28,
  },
  title: { color: "#10212B", fontSize: 28, fontWeight: "700", marginBottom: 8 },
  subtitle: { color: "#52626D", fontSize: 15, marginBottom: 24 },
  button: {
    backgroundColor: "#0F766E",
    minHeight: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  body: { color: "#52626D" },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 22,
  },
  link: { color: "#0F766E", fontWeight: "700" },
  serverError: { color: "#B3261E", marginBottom: 12 },
});
