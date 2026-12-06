/**
 * Screen 11 — Add Recipient (`recipient/new.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 12 — Add Recipient (with field error)
 *
 * What to build:
 * - Form built with React Hook Form + Zod (`recipientSchema.ts`):
 *   full name (2–60 chars), receiving country (`PH`, `NG`, `IN`, `KE`, `MX`),
 *   phone (`+` + country code + 8–14 digits, spaces ignored), payout account (6–34 alphanumeric).
 * - Disable "Save Recipient" while invalid; show custom Zod error messages with red border/fill/icon.
 * - Insert row into `recipients` table (DB sets `user_id = auth.uid()`) and navigate back
 *   to whichever screen opened it (Recipients tab or Choose Recipient).
 */

import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RecipientFormFields } from "../../components/RecipientFormFields";
import { supabase } from "../../lib/supabase";
import {
  RECEIVE_COUNTRIES,
  recipientSchema,
  toRecipientRow,
  type RecipientForm,
} from "../../schemas/recipientSchema";
import type { ReceiveCountry } from "../../types/models";

const AddRecipientScreen = () => {
{/** Choose Recipient may pass ?country=NG so the form starts on that country. */}

const params = useLocalSearchParams<{ country?: string }>();
  const initialCountry: ReceiveCountry = (RECEIVE_COUNTRIES as readonly string[]).includes(
    params.country ?? ""
  )
    ? (params.country as ReceiveCountry)
    : "PH";

  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = useForm<RecipientForm>({
    resolver: zodResolver(recipientSchema),
    mode: "onTouched",
    defaultValues: {
      full_name: "",
      country: initialCountry,
      phone: "",
      payout_account: "",
    },
  });


const onSubmit = async (values: RecipientForm) => {
    setSubmitError(null);
    {/** The database sets user_id from the signed-in user. */} 
    const { error } = await supabase.from("recipients").insert(toRecipientRow(values));
    if (error) {
      setSubmitError("We couldn't save this recipient. Check your connection and try again.");
      return;
    }
    {/** Back to whichever screen opened this one (Recipients or Choose Recipient). */} 
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/recipients");
    }
}

  const disabled = !isValid || isSubmitting;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.heading}>Add recipient</Text>
        <Text style={styles.subtitle}>
          Add someone you send money to. Everything stays private to your account.
        </Text>

        <RecipientFormFields control={control} />

        {submitError ? (
          <View style={styles.submitError}>
            <Ionicons name="alert-circle-outline" size={18} color="#B3261E" />
            <Text style={styles.submitErrorText}>{submitError}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={ () => handleSubmit(onSubmit)()}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          style={[styles.button, disabled && styles.buttonDisabled]}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Save Recipient</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default AddRecipientScreen;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: "700", color: "#10212B" },
  subtitle: { fontSize: 13, color: "#52626D", marginTop: 4, marginBottom: 16 },
  submitError: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FDECEA",
    borderWidth: 1,
    borderColor: "#B3261E",
    marginBottom: 12,
  },
  submitErrorText: { flex: 1, fontSize: 13, color: "#B3261E" },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonDisabled: { backgroundColor: "#9FB8B4" },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
});
