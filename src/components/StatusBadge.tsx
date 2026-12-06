/**
 * StatusBadge Component (`StatusBadge.tsx`)
 *
 * Owner: Member 4 - Tejanpreet Singh Dherdi (Recipients, History, Status Engine & Final Docs)
 * Phase 2 Reference: Sections B.1 & B.2 (Accessibility)
 *
 * What to build:
 * - Displays BOTH an icon and word label (never colour alone):
 *   - Pending: clock icon, `#7C4A03` on `#FEF3C7`
 *   - Processing: arrows icon, `#1D4ED8` on `#E8EEFC`
 *   - Successful: check icon, `#15803D` on `#E8F5EC`
 *   - Failed: cross icon, `#B3261E` on light red fill
 */

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { TransactionStatus } from "../types/models";

const STYLES: Record<
  TransactionStatus,
  { icon: keyof typeof Ionicons.glyphMap; fg: string; bg: string }
> = {
  Pending: { icon: "time-outline", fg: "#7C4A03", bg: "#FEF3C7" },
  Processing: { icon: "swap-horizontal", fg: "#1D4ED8", bg: "#E8EEFC" },
  Successful: { icon: "checkmark", fg: "#15803D", bg: "#E8F5EC" },
  Failed: { icon: "close", fg: "#B3261E", bg: "#FDECEA" },
};

const StatusBadge = ({ status }: { status: TransactionStatus }) => {
  const s = STYLES[status];
  return (
    <View
      style={[styles.badge, { backgroundColor: s.bg }]}
      accessibilityLabel={`Status: ${status}`}
    >
      <Ionicons name={s.icon} size={12} color={s.fg} />
      <Text style={[styles.text, { color: s.fg }]}>{status}</Text>
    </View>
  );
};

export default StatusBadge;

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  text: { fontSize: 13, fontWeight: "600" },
});
