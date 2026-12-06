import { StyleSheet, Text, View } from "react-native";
import type { Currency, Wallet } from "../types/models";

const currencyNames: Record<Currency, string> = {
  CAD: "Canadian dollars",
  USD: "US dollars",
  GBP: "British pounds",
};

function money(currency: Currency, amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency,
  }).format(amount);
}

export function BalanceCard({ wallets }: { wallets: Wallet[] }) {
  const balances = new Map(
    wallets.map((wallet) => [wallet.currency, wallet.balance]),
  );
  const primary = balances.get("CAD") ?? 0;

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>TOTAL SIMULATED BALANCE</Text>
      <Text style={styles.primary}>{money("CAD", primary)}</Text>
      <View style={styles.list}>
        {(["CAD", "USD", "GBP"] as const).map((currency) => (
          <View key={currency} style={styles.row}>
            <Text style={styles.currency}>{currencyNames[currency]}</Text>
            <Text style={styles.amount}>
              {money(currency, balances.get(currency) ?? 0)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#0F766E",
    borderRadius: 14,
    padding: 20,
    marginVertical: 12,
  },
  kicker: {
    color: "#D6F1ED",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  primary: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
    marginVertical: 10,
  },
  list: { borderTopColor: "#FFFFFF55", borderTopWidth: 1, paddingTop: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  currency: { color: "#E6F4F2", fontSize: 14 },
  amount: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
