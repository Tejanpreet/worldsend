/**
 * Screen 4 — Send (`(tabs)/send.tsx`)
/**
 * Screen 4 — Send (`(tabs)/send.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-ups: Figures 5 & 6 — Send (valid amount + amount above balance)
 */

import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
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
import {
  CountryPicker,
  RECEIVE_OPTIONS,
  SEND_OPTIONS,
} from "../../components/CountryPicker";
import { FormField } from "../../components/FormField";
import { SimulatedBanner } from "../../components/SimulatedBanner";
import { useTransfer } from "../../context/TransferContext";
import { loadLastCountries } from "../../lib/lastCountries";
import { formatMoney, formatRate, parseAmount } from "../../lib/money";
import { quote } from "../../lib/quote";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { buildAmountSchema } from "../../schemas/amountSchema";
import type {
  Corridor,
  ReceiveCountry,
  SendCountry,
  Wallet,
} from "../../types/models";

export default function SendScreen() {
  const { setDraft } = useTransfer();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [corridors, setCorridors] = useState<Corridor[]>([]);
  const [from, setFrom] = useState<SendCountry>("CA");
  const [to, setTo] = useState<ReceiveCountry>("PH");
  const [amountText, setAmountText] = useState("");
  const countriesReady = useRef(false);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadError("Add your Supabase URL and publishable key to .env.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");

    await supabase.rpc("advance_transactions");

    const [walletResult, corridorResult, profileResult] = await Promise.all([
      supabase.from("wallets").select("currency, balance").order("currency"),
      supabase.from("corridors").select("*"),
      supabase.from("profiles").select("home_country").maybeSingle(),
    ]);

    const failure = walletResult.error ?? corridorResult.error;
    if (failure) {
      setLoadError(failure.message);
      setLoading(false);
      return;
    }

    setWallets(walletResult.data as Wallet[]);
    setCorridors(corridorResult.data as Corridor[]);

    // First open: last-used countries, else the user's home country -> Philippines.
    if (!countriesReady.current) {
      const last = await loadLastCountries();
      const home = profileResult.data?.home_country as SendCountry | undefined;
      setFrom(last?.from ?? home ?? "CA");
      setTo(last?.to ?? "PH");
      countriesReady.current = true;
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const corridor =
    corridors.find(
      (c) => c.send_country === from && c.receive_country === to,
    ) ?? null;
  const balance =
    wallets.find((w) => w.currency === corridor?.send_currency)?.balance ?? 0;

  // Quote and validation are recomputed on every render, so they can never disagree.
  const amount = parseAmount(amountText);
  const q = corridor && amount !== null ? quote(corridor, amount) : null;

  let amountError = "";
  let valid = false;
  if (amountText.trim() !== "" && corridor) {
    if (amount === null) {
      amountError = "Enter an amount like 250.00 (up to 2 decimals).";
    } else {
      const result = buildAmountSchema(
        balance,
        quote(corridor, amount).fee,
        corridor.send_currency,
      ).safeParse({ amount });
      if (result.success) valid = true;
      else amountError = result.error.issues[0]?.message ?? "Check the amount.";
    }
  }

  const handleContinue = () => {
    if (!corridor || amount === null || !valid) return;
    setDraft({ corridor, sendAmount: amount, recipientId: null });
    router.push("/transfer/recipient");
  };

  if (loading && corridors.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.muted}>Loading…</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>⚠ {loadError}</Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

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
        <Text style={styles.title}>Send money</Text>
        <SimulatedBanner text="SIMULATION — no real money will move." />

        <CountryPicker
          label="From"
          value={from}
          options={SEND_OPTIONS}
          onChange={setFrom}
        />
        <CountryPicker
          label="To"
          value={to}
          options={RECEIVE_OPTIONS}
          onChange={setTo}
        />

        {corridor ? (
          <>
            <Text style={styles.balance}>
              Available: {formatMoney(balance, corridor.send_currency)}
            </Text>
            <FormField
              label={`Amount (${corridor.send_currency})`}
              value={amountText}
              onChangeText={setAmountText}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={amountError}
            />

            <View style={styles.card}>
              <Row label="Rate" value={formatRate(corridor)} />
              <Row
                label="Fee"
                value={q ? formatMoney(q.fee, corridor.send_currency) : "—"}
              />
              <Row
                label="You pay"
                value={
                  q ? formatMoney(q.totalPay, corridor.send_currency) : "—"
                }
              />
              <Row
                label="They receive"
                value={
                  q
                    ? formatMoney(q.receiveAmount, corridor.receive_currency)
                    : "—"
                }
                bold
              />
              <Text style={styles.note}>
                Sample rate, for illustration only · as of {corridor.rate_as_of}
              </Text>
            </View>
          </>
        ) : (
          <Text style={styles.error}>We do not support that route yet.</Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !valid }}
          disabled={!valid}
          onPress={handleContinue}
          style={[styles.button, !valid && styles.buttonDisabled]}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F5F8FA" },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
    backgroundColor: "#F5F8FA",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#10212B", marginBottom: 4 },
  muted: { color: "#52626D", fontSize: 15 },
  balance: { color: "#52626D", fontSize: 14, marginBottom: 8 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    padding: 16,
    gap: 8,
    marginBottom: 20,
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  rowLabel: { color: "#52626D", fontSize: 15 },
  rowValue: {
    color: "#10212B",
    fontSize: 15,
    flexShrink: 1,
    textAlign: "right",
  },
  bold: { fontWeight: "800" },
  note: { color: "#52626D", fontSize: 12, marginTop: 4 },
  error: { color: "#B3261E", fontSize: 14, marginBottom: 12 },
  button: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonDisabled: { backgroundColor: "#9DB8B5" },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
