/**
 * Screen 4 — Send (`(tabs)/send.tsx`)
 *
 * Owner: Member 2 (Send Money Flow & Local Persistence)
 * Phase 2 Mock-ups: Figures 5 & 6 — Send (valid amount + amount above balance)
 *
 * What to build:
 * - Call `advance_transactions()` and reload wallet balances + `corridors` on focus.
 * - Read `worldsend:last-countries` from AsyncStorage on open (default to user's `home_country` → `"PH"` if empty).
 * - Country pickers (`CountryPicker.tsx`) for From (`CA`/`US`/`GB`) and To (`PH`/`NG`/`IN`/`KE`/`MX`).
 * - Live quote computed via `quote.ts` (rate, fee, total you pay, recipient gets) + "Sample rate, for illustration only".
 * - Validate amount with `amountSchema.ts` (5.00–5,000.00, ≤ 2 decimals, `amount + fee <= balance`).
 * - Disable "Continue" while invalid; save corridor + sendAmount to `TransferContext` and push `/transfer/recipient`.
 */

import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import CountryPicker, {
  type CountryOption,
} from "../../components/CountryPicker";
import { useAuth } from "../../context/AuthContext";
import { useTransfer } from "../../context/TransferContext";
import { quote, type Corridor } from "../../lib/quote";
import { supabase } from "../../lib/supabase";
import { buildAmountSchema } from "../../schemas/amountSchema";

type CorridorRow = Corridor & {
  id: string;
  send_country: string;
  send_currency: string;
  receive_country: string;
  receive_currency: string;
};

type WalletRow = {
  balance: number;
  currency: string;
};

const SEND_COUNTRIES: CountryOption[] = [
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
];

const RECEIVE_COUNTRIES: CountryOption[] = [
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "KE", name: "Kenya", flag: "🇰🇪" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
];

const CURRENCY_SYMBOLS: Record<string, string> = {
  CAD: "$",
  USD: "$",
  GBP: "£",
  PHP: "₱",
  NGN: "₦",
  INR: "₹",
  KES: "KSh ",
  MXN: "$",
};

function currencySymbol(currency: string) {
  return CURRENCY_SYMBOLS[currency] ?? `${currency} `;
}

function formatMoney(value: number, currency: string) {
  return `${currencySymbol(currency)}${value.toFixed(2)}`;
}

export default function SendScreen() {
  const { session, loading: authLoading } = useAuth();
  const { setDraft } = useTransfer();

  const [corridors, setCorridors] = useState<CorridorRow[]>([]);
  const [wallets, setWallets] = useState<WalletRow[]>([]);

  const [sendCountry, setSendCountry] = useState<string | null>(null);
  const [receiveCountry, setReceiveCountry] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTransferOptions() {
      if (authLoading) return;

      if (!session?.user?.id) {
        if (active) {
          setError("Please sign in to send a transfer.");
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      const [corridorResult, walletResult] = await Promise.all([
        supabase.from("corridors").select("*"),
        supabase
          .from("wallets")
          .select("balance,currency")
          .eq("user_id", session.user.id),
      ]);

      if (!active) return;

      if (corridorResult.error) {
        setError(corridorResult.error.message);
        setLoading(false);
        return;
      }

      if (walletResult.error) {
        setError(walletResult.error.message);
        setLoading(false);
        return;
      }

      const loadedCorridors = (corridorResult.data ?? []) as CorridorRow[];

      const loadedWallets = (walletResult.data ?? []) as WalletRow[];

      if (loadedCorridors.length === 0) {
        setError("No transfer corridors are currently available.");
        setLoading(false);
        return;
      }

      if (loadedWallets.length === 0) {
        setError("You do not have a wallet available for transfers.");
        setLoading(false);
        return;
      }

      const availableSendCountries = SEND_COUNTRIES.filter((country) =>
        loadedCorridors.some(
          (corridor) =>
            corridor.send_country === country.code &&
            loadedWallets.some(
              (wallet) => wallet.currency === corridor.send_currency,
            ),
        ),
      );

      if (availableSendCountries.length === 0) {
        setError("No available sending country matches your wallet currency.");
        setLoading(false);
        return;
      }

      setCorridors(loadedCorridors);
      setWallets(loadedWallets);

      setSendCountry((current) =>
        current &&
        availableSendCountries.some((country) => country.code === current)
          ? current
          : availableSendCountries[0].code,
      );

      setLoading(false);
    }

    loadTransferOptions();

    return () => {
      active = false;
    };
  }, [session?.user?.id, authLoading]);

  const availableSendCountries = useMemo(() => {
    return SEND_COUNTRIES.filter((country) =>
      corridors.some(
        (corridor) =>
          corridor.send_country === country.code &&
          wallets.some((wallet) => wallet.currency === corridor.send_currency),
      ),
    );
  }, [corridors, wallets]);

  const selectedWallet = useMemo(() => {
    if (!sendCountry) return null;

    const matchingCorridor = corridors.find(
      (corridor) => corridor.send_country === sendCountry,
    );

    if (!matchingCorridor) return null;

    return (
      wallets.find(
        (wallet) => wallet.currency === matchingCorridor.send_currency,
      ) ?? null
    );
  }, [sendCountry, corridors, wallets]);

  const availableReceiveCountries = useMemo(() => {
    if (!sendCountry || !selectedWallet) return [];

    return RECEIVE_COUNTRIES.filter((country) =>
      corridors.some(
        (corridor) =>
          corridor.send_country === sendCountry &&
          corridor.send_currency === selectedWallet.currency &&
          corridor.receive_country === country.code,
      ),
    );
  }, [sendCountry, selectedWallet, corridors]);

  const selectedCorridor = useMemo(() => {
    if (!sendCountry || !receiveCountry || !selectedWallet) return null;

    return (
      corridors.find(
        (corridor) =>
          corridor.send_country === sendCountry &&
          corridor.send_currency === selectedWallet.currency &&
          corridor.receive_country === receiveCountry,
      ) ?? null
    );
  }, [sendCountry, receiveCountry, selectedWallet, corridors]);

  const parsedAmount = Number(amount);

  const calculatedQuote = useMemo(() => {
    if (
      !selectedCorridor ||
      !amount.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      return null;
    }

    return quote(selectedCorridor, parsedAmount);
  }, [selectedCorridor, amount, parsedAmount]);

  function handleSendCountryChange(countryCode: string) {
    setSendCountry(countryCode);
    setReceiveCountry(null);
    setAmount("");
  }

  function handleContinue() {
    if (!selectedCorridor || !selectedWallet) {
      Alert.alert(
        "Choose a transfer route",
        "Please select a valid sending and receiving country.",
      );
      return;
    }

    const validation = buildAmountSchema(
      Number(selectedWallet.balance),
      calculatedQuote?.fee ?? 0,
    ).safeParse({ amount: parsedAmount });

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message ??
        "Please enter a valid transfer amount.";

      Alert.alert("Check transfer amount", message);
      return;
    }

    setDraft({
      corridor: selectedCorridor.id,
      sendAmount: parsedAmount,
      recipientId: null,
    });

    router.push("/transfer/recipient");
  }

  if (authLoading || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087E6B" />
        <Text style={styles.loadingText}>Loading transfer options...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Unable to load transfers</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => router.replace("/(tabs)/send")}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Send money</Text>
        <Text style={styles.subtitle}>
          Choose where your money is coming from and where it is going.
        </Text>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available balance</Text>
          {selectedWallet ? (
            <Text style={styles.balanceAmount}>
              {formatMoney(
                Number(selectedWallet.balance),
                selectedWallet.currency,
              )}
            </Text>
          ) : (
            <Text style={styles.balanceAmount}>Select a sending country</Text>
          )}
        </View>

        <View style={styles.section}>
          <CountryPicker
            label="Sending from"
            value={sendCountry}
            countries={availableSendCountries}
            onChange={handleSendCountryChange}
            placeholder="Choose sending country"
          />

          <CountryPicker
            label="Sending to"
            value={receiveCountry}
            countries={availableReceiveCountries}
            onChange={(countryCode) => {
              setReceiveCountry(countryCode);
              setAmount("");
            }}
            placeholder="Choose receiving country"
            disabled={!sendCountry || availableReceiveCountries.length === 0}
          />

          {sendCountry && availableReceiveCountries.length === 0 && (
            <Text style={styles.helperText}>
              No destinations are currently available for this sending country
              and wallet.
            </Text>
          )}
        </View>

        {selectedCorridor && selectedWallet && (
          <View style={styles.section}>
            <Text style={styles.inputLabel}>Amount to send</Text>

            <View style={styles.amountInputContainer}>
              <Text style={styles.currencyPrefix}>
                {currencySymbol(selectedCorridor.send_currency)}
              </Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#98A2B3"
                keyboardType="decimal-pad"
                style={styles.amountInput}
                accessibilityLabel="Amount to send"
              />
              <Text style={styles.currencyCode}>
                {selectedCorridor.send_currency}
              </Text>
            </View>

            <Text style={styles.helperText}>
              Available:{" "}
              {formatMoney(
                Number(selectedWallet.balance),
                selectedWallet.currency,
              )}
            </Text>

            {calculatedQuote && (
              <View style={styles.quoteCard}>
                <View style={styles.quoteRow}>
                  <Text style={styles.quoteLabel}>Exchange rate</Text>
                  <Text style={styles.quoteValue}>
                    1 {selectedCorridor.send_currency} ={" "}
                    {Number(selectedCorridor.rate).toFixed(4)}{" "}
                    {selectedCorridor.receive_currency}
                  </Text>
                </View>

                <View style={styles.quoteRow}>
                  <Text style={styles.quoteLabel}>Transfer fee</Text>
                  <Text style={styles.quoteValue}>
                    {formatMoney(
                      calculatedQuote.fee,
                      selectedCorridor.send_currency,
                    )}
                  </Text>
                </View>

                <View style={styles.quoteDivider} />

                <View style={styles.quoteRow}>
                  <Text style={styles.totalLabel}>Total deducted</Text>
                  <Text style={styles.totalValue}>
                    {formatMoney(
                      calculatedQuote.totalPay,
                      selectedCorridor.send_currency,
                    )}
                  </Text>
                </View>

                <View style={styles.receiveBox}>
                  <Text style={styles.receiveLabel}>Recipient receives</Text>
                  <Text style={styles.receiveAmount}>
                    {formatMoney(
                      calculatedQuote.receiveAmount,
                      selectedCorridor.receive_currency,
                    )}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        <Pressable
          onPress={handleContinue}
          disabled={!selectedCorridor || !amount.trim()}
          style={({ pressed }) => [
            styles.continueButton,
            (!selectedCorridor || !amount.trim()) &&
              styles.continueButtonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.continueText}>Continue</Text>
        </Pressable>

        <Text style={styles.footerNote}>
          Your transfer will be reviewed before you confirm it.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 22,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: "#667085",
    fontSize: 14,
  },
  heading: {
    color: "#101828",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },
  subtitle: {
    color: "#667085",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 22,
  },
  balanceCard: {
    backgroundColor: "#064E3B",
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  balanceLabel: {
    color: "#D1FAE5",
    fontSize: 13,
    fontWeight: "500",
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 8,
  },
  section: {
    marginBottom: 22,
  },
  inputLabel: {
    color: "#344054",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  amountInputContainer: {
    minHeight: 58,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D0D5DD",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  currencyPrefix: {
    color: "#344054",
    fontSize: 18,
    fontWeight: "600",
  },
  amountInput: {
    flex: 1,
    color: "#101828",
    fontSize: 20,
    paddingHorizontal: 8,
    minWidth: 0,
  },
  currencyCode: {
    color: "#667085",
    fontSize: 13,
    fontWeight: "600",
  },
  helperText: {
    color: "#667085",
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
  },
  quoteCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAECF0",
    borderRadius: 14,
    padding: 16,
    marginTop: 18,
  },
  quoteRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginVertical: 7,
    gap: 12,
  },
  quoteLabel: {
    color: "#667085",
    fontSize: 13,
    flex: 1,
  },
  quoteValue: {
    color: "#344054",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
  },
  quoteDivider: {
    height: 1,
    backgroundColor: "#EAECF0",
    marginVertical: 10,
  },
  totalLabel: {
    color: "#101828",
    fontSize: 14,
    fontWeight: "700",
  },
  totalValue: {
    color: "#101828",
    fontSize: 14,
    fontWeight: "700",
  },
  receiveBox: {
    backgroundColor: "#ECFDF3",
    borderRadius: 10,
    padding: 14,
    marginTop: 14,
  },
  receiveLabel: {
    color: "#027A48",
    fontSize: 13,
    fontWeight: "600",
  },
  receiveAmount: {
    color: "#05603A",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 5,
  },
  continueButton: {
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: "#087E6B",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  continueButtonDisabled: {
    backgroundColor: "#98A2B3",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  continueText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  footerNote: {
    color: "#98A2B3",
    fontSize: 12,
    textAlign: "center",
    marginTop: 14,
  },
  errorTitle: {
    color: "#101828",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },
  errorText: {
    color: "#667085",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
  retryButton: {
    backgroundColor: "#087E6B",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 18,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
