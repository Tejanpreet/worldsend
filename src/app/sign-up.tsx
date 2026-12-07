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

const countries = [
  { code: "CA", label: "Canada" },
  { code: "US", label: "United States" },
  { code: "GB", label: "United Kingdom" },
] as const;

export default function SignUpScreen() {
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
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
    setNotice("");
    if (!isSupabaseConfigured) {
      setServerError("Add your Supabase URL and publishable key to .env.");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.full_name,
          home_country: values.home_country,
        },
      },
    });

    if (error) {
      setServerError(error.message);
    } else if (!data.session) {
      setNotice("Check your email to confirm your account, then sign in.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior="padding"
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Set up WorldSend with your email.</Text>

        <Controller
          control={control}
          name="full_name"
          render={({ field, fieldState }) => (
            <FormField
              label="Full name"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoComplete="name"
            />
          )}
        />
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
              autoComplete="new-password"
            />
          )}
        />
        <Controller
          control={control}
          name="confirm_password"
          render={({ field, fieldState }) => (
            <FormField
              label="Confirm password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry
              autoComplete="new-password"
            />
          )}
        />

        <Text style={styles.label}>Home country</Text>
        <Controller
          control={control}
          name="home_country"
          render={({ field, fieldState }) => (
            <>
              <View style={styles.countryRow}>
                {countries.map((country) => (
                  <Pressable
                    key={country.code}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: field.value === country.code,
                    }}
                    onPress={() => field.onChange(country.code)}
                    style={[
                      styles.countryButton,
                      field.value === country.code && styles.countrySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.countryText,
                        field.value === country.code &&
                          styles.countryTextSelected,
                      ]}
                    >
                      {country.code}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.countryNames}>
                Canada · United States · United Kingdom
              </Text>
              {fieldState.error ? (
                <Text style={styles.serverError}>
                  {fieldState.error.message}
                </Text>
              ) : null}
            </>
          )}
        />

        {serverError ? (
          <Text style={styles.serverError}>{serverError}</Text>
        ) : null}
        {notice ? (
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            {notice}
          </Text>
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
            {isSubmitting ? "Creating account…" : "Create Account"}
          </Text>
        </Pressable>

        <View style={styles.signinRow}>
          <Text style={styles.body}>Already have an account? </Text>
          <Link href="/sign-in" style={styles.link}>
            Sign in
          </Link>
        </View>

        <SimulatedBanner text="WorldSend is a course prototype. It does not move real money." />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { padding: 24, paddingTop: 32 },
  title: { color: "#10212B", fontSize: 26, fontWeight: "700", marginBottom: 8 },
  subtitle: { color: "#52626D", fontSize: 15, marginBottom: 22 },
  label: { color: "#10212B", fontWeight: "600", marginBottom: 8 },
  countryRow: { flexDirection: "row", gap: 10 },
  countryButton: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#AAB7BF",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  countrySelected: { borderColor: "#0F766E", backgroundColor: "#E7F4F2" },
  countryText: { color: "#52626D", fontWeight: "700" },
  countryTextSelected: { color: "#0F766E" },
  countryNames: {
    color: "#52626D",
    fontSize: 12,
    marginTop: 6,
    marginBottom: 14,
  },
  serverError: { color: "#B3261E", marginTop: 8 },
  notice: { color: "#0F766E", marginVertical: 12 },
  button: {
    backgroundColor: "#0F766E",
    minHeight: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  body: { color: "#52626D" },
  signinRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 22,
  },
  link: { color: "#0F766E", fontWeight: "700" },
});
