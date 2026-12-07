import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FormField } from "../../components/FormField";
import { SimulatedBanner } from "../../components/SimulatedBanner";
import { useAuth } from "../../context/AuthContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { profileSchema, type ProfileValues } from "../../schemas/profileSchema";

const countryNames: Record<string, string> = {
  CA: "Canada",
  US: "United States",
  GB: "United Kingdom",
};

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const [homeCountry, setHomeCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");
  const [saved, setSaved] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: "" },
  });

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      if (!session?.user || !isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, home_country")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;
      if (error) {
        setServerError(error.message);
      } else {
        reset({ full_name: data.full_name });
        setHomeCountry(data.home_country);
      }
      setLoading(false);
    }

    loadProfile();
    return () => {
      mounted = false;
    };
  }, [session?.user.id, reset]);

  const saveProfile = async (values: ProfileValues) => {
    if (!session?.user || !isSupabaseConfigured) return;

    setSaving(true);
    setServerError("");
    setSaved(false);

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: values.full_name })
      .eq("id", session.user.id);

    if (error) {
      setServerError(error.message);
    } else {
      reset(values);
      setSaved(true);
    }
    setSaving(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert(
        "Sign out failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const email = session?.user.email ?? "";
  const initials = (email.split("@")[0] || "W")
    .split(/[._-]/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <KeyboardAvoidingView style={styles.page} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
      <Text style={styles.title}>Profile</Text>

      <View style={styles.avatar}>
        <Text style={styles.initials}>{initials}</Text>
      </View>

      <Text style={styles.label}>Email</Text>
      <Text style={styles.readOnly}>{email || "—"}</Text>

      <Text style={styles.label}>Home country</Text>
      <Text style={styles.readOnly}>
        {countryNames[homeCountry] ?? "Loading…"}
      </Text>

      <Text style={styles.sectionTitle}>Your name</Text>
      {loading ? (
        <ActivityIndicator color="#0F766E" />
      ) : (
        <>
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

          {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
          {saved ? <Text style={styles.success}>Profile saved.</Text> : null}

          <Pressable
            accessibilityRole="button"
            disabled={saving || !isDirty}
            onPress={() => {
              void handleSubmit(saveProfile)();
            }}
            style={[styles.button, (saving || !isDirty) && styles.disabled]}
          >
            <Text style={styles.buttonText}>
              {saving ? "Saving…" : "Save Changes"}
            </Text>
          </Pressable>
        </>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={handleSignOut}
        style={styles.signOut}
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>

      <SimulatedBanner text="All balances in WorldSend are simulated." />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { flexGrow: 1, padding: 22, backgroundColor: "#F5F8FA" },
  title: {
    color: "#10212B",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 22,
  },
  avatar: {
    height: 68,
    width: 68,
    borderRadius: 34,
    backgroundColor: "#D8EFEC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  initials: { color: "#0F766E", fontSize: 22, fontWeight: "700" },
  label: { color: "#52626D", fontSize: 13, marginTop: 10 },
  readOnly: { color: "#10212B", fontSize: 16, paddingVertical: 8 },
  sectionTitle: {
    color: "#10212B",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 22,
  },
  error: { color: "#B3261E", marginBottom: 8 },
  success: { color: "#0F766E", marginBottom: 8 },
  button: {
    minHeight: 48,
    backgroundColor: "#0F766E",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.55 },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  signOut: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#B3261E",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
  },
  signOutText: { color: "#B3261E", fontWeight: "700" },
});
