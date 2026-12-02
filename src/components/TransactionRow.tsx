/**
 * TransactionRow Component (`TransactionRow.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Mock-ups: Figures 4 & 14 — Wallet / History
 *
 * What to build:
 * - Row card showing initials or `+` icon, recipient name or "Cheque deposit",
 *   date/subtitle, signed amount (`-CA$...` or `+CA$...`), and `StatusBadge`.
 */

import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Transaction } from "../types/models";
import  StatusBadge  from "./StatusBadge";

const SYMBOL: Record<string, string> = { CAD: "CA$", USD: "US$", GBP: "£" };
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const money = (n: number, currency: string) => {
  const body = n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${SYMBOL[currency] ?? ""}${body}`;
}

function shortDate(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${MONTHS[d.getMonth()]} ${d.getDate()} · ${hh}:${mm}`;
}

function initials(name: string | null) {
  if (!name) return "?";
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

type Props = { transaction: Transaction; onPress: () => void };

export function TransactionRow({ transaction: t, onPress }: Props) {
  const isDeposit = t.kind === "Deposit";
  const title = isDeposit ? "Cheque deposit" : t.recipient_name ?? "Transfer";
  const subtitle = isDeposit
    ? `${shortDate(t.created_at)} · ${t.currency} wallet`
    : shortDate(t.created_at);
  const signed = isDeposit
    ? `+${money(t.amount, t.currency)}`
    : `-${money(t.amount + t.fee, t.currency)}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${signed}, ${t.status}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.chip}>
        <Text style={styles.chipText}>{isDeposit ? "+" : initials(t.recipient_name)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, isDeposit && styles.deposit]}>{signed}</Text>
        <StatusBadge status={t.status} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D5DEE4",
  },
  pressed: { opacity: 0.6 },
  chip: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: { color: "#0F766E", fontWeight: "700", fontSize: 14 },
  info: { flex: 1 },
  title: { color: "#10212B", fontSize: 16, fontWeight: "600" },
  sub: { color: "#52626D", fontSize: 13, marginTop: 2 },
  right: { alignItems: "flex-end", gap: 4 },
  amount: { color: "#10212B", fontSize: 16, fontWeight: "700" },
  deposit: { color: "#15803D" },
});