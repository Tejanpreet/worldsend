import { StyleSheet, Text, View } from "react-native";
import type { Transaction } from "../types/models";

type Props = {
  transaction: Transaction;
};

export function TransactionRow({ transaction }: Props) {
  const isIncoming = transaction.kind === "Deposit";

  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Text style={styles.iconText}>{isIncoming ? "+" : "↗"}</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.name}>
          {transaction.recipient_name ??
            (isIncoming ? "Cheque deposit" : "Money transfer")}
        </Text>

        <Text style={styles.date}>
          {new Date(transaction.created_at).toLocaleDateString()}
          {" • "}
          {transaction.status}
        </Text>
      </View>

      <Text
        style={[styles.amount, { color: isIncoming ? "#0F766E" : "#B3261E" }]}
      >
        {isIncoming ? "+" : "-"}
        {transaction.currency} {Number(transaction.amount).toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginBottom: 10,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F766E",
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#10212B",
  },
  date: {
    fontSize: 12,
    color: "#52626D",
    marginTop: 5,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
  },
});
