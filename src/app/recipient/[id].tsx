/**
 * Screen 12 — Edit Recipient (`recipient/[id].tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-up: Figure 13 — Edit Recipient
 *
 * What to build:
 * - Load the recipient matching route param `id` from Supabase.
 * - Pre-fill React Hook Form + Zod (`recipientSchema.ts`) with "Save Changes".
 * - "Delete Recipient" button (Error red `#B3261E`) deletes from `recipients`
 *   (note: `transactions.recipient_id` uses `on delete set null`, preserving transfer history).
 */

import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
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
  recipientSchema,
  toRecipientRow,
  type RecipientForm,
} from "../../schemas/recipientSchema";
import type { Recipient } from "../../types/models";

const leave = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/(tabs)/recipients");
  }
};

const EditRecipientForm= ({ recipient }: { recipient: Recipient }) => {
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = useForm<RecipientForm>({
    resolver: zodResolver(recipientSchema),
    mode: "onTouched",
    defaultValues: {
      full_name: recipient.full_name,
      country: recipient.country,
      phone: recipient.phone,
      payout_account: recipient.payout_account,
    },
  });

  const busy = isSubmitting || deleting;
  const saveDisabled = !isValid || busy;

  const onSave = async (values: RecipientForm) => {
     setFormError(null);
    const { data, error } = await supabase
      .from("recipients")
      .update(toRecipientRow(values))
      .eq("id", recipient.id)
      .select("id");
    if (error) {
      setFormError("We couldn't save your changes. Check your connection and try again.");
      return;
    }
    {/**RLS can match zero rows without an error (e.g. deleted elsewhere). */} 
    if (!data || data.length === 0) {
      setFormError("This recipient no longer exists.");
      return;
    }
    leave();
  };

  const onDelete = async () => {
    setFormError(null);
    setDeleting(true);
    const { error } = await supabase.from("recipients").delete().eq("id", recipient.id);
    setDeleting(false);
    if (error) {
      setFormError("We couldn't delete this recipient. Check your connection and try again.");
      return;
    }
    leave();
  };

  const confirmDelete = () => {
     Alert.alert(
      "Delete recipient?",
      `${recipient.full_name} will be removed. Past transfers keep the name they were sent to.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete },
      ]
    );
  }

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
        <Text style={styles.heading}>Edit recipient</Text>

        <RecipientFormFields control={control} />

        {formError ? (
          <View style={styles.formError}>
            <Ionicons name="alert-circle-outline" size={18} color="#B3261E" />
            <Text style={styles.formErrorText}>{formError}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={ () => handleSubmit(onSave)()}
          disabled={saveDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: saveDisabled }}
          style={[styles.primaryButton, saveDisabled && styles.primaryButtonDisabled]}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Save Changes</Text>
          )}
        </Pressable>

        <Pressable
          onPress={confirmDelete}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          style={[styles.deleteButton, busy && styles.deleteButtonDisabled]}
        >
          {deleting ? (
            <ActivityIndicator color="#B3261E" />
          ) : (
            <Text style={styles.deleteButtonText}>Delete Recipient</Text>
          )}
        </Pressable>
        <Text style={styles.note}>Past transfers keep the name they were sent to.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )

}

const EditRecipientScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  {/**
    Plain useEffect (not useFocusEffect): load once per id. Reloading on every
    focus would reset the form while the user is typing. */}

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error } = await supabase
        .from("recipients")
        .select("id, user_id, full_name, country, phone, payout_account")
        .eq("id", id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        setStatus("error");
      } else if (!data) {
        setStatus("missing");
      } else {
        setRecipient(data as Recipient);
        setStatus("ready");
      }
    }
  load(); 

  return () => {
    active = false ;
  }
  }, [id , attempt]);

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" accessibilityLabel="Loading recipient" />
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={28} color="#B3261E" />
        <Text style={styles.errorText}>
          We couldn&apos;t load this recipient. Check your connection and try again.
        </Text>
        <Pressable
          onPress={() => {
            setStatus("loading");
            setAttempt((n) => n + 1);
          }}
          accessibilityRole="button"
          style={styles.outlineButton}
        >
          <Text style={styles.outlineButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (status === "missing" || !recipient) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>This recipient no longer exists.</Text>
        <Pressable onPress={leave} accessibilityRole="button" style={styles.outlineButton}>
          <Text style={styles.outlineButtonText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return <EditRecipientForm recipient={recipient} />;

}

export default EditRecipientScreen;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
    backgroundColor: "#F5F8FA",
  },
  heading: { fontSize: 24, fontWeight: "700", color: "#10212B", marginBottom: 16 },
  errorText: { fontSize: 16, color: "#B3261E", textAlign: "center" },
  formError: {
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
  formErrorText: { flex: 1, fontSize: 13, color: "#B3261E" },
  primaryButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryButtonDisabled: { backgroundColor: "#9FB8B4" },
  primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  deleteButton: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#B3261E",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  deleteButtonDisabled: { opacity: 0.5 },
  deleteButtonText: { color: "#B3261E", fontSize: 16, fontWeight: "600" },
  note: { fontSize: 13, color: "#52626D", textAlign: "center", marginTop: 8 },
  outlineButton: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  outlineButtonText: { color: "#0F766E", fontSize: 16, fontWeight: "600" },
});
