/**
 * ChequeSlot Component (`ChequeSlot.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Figures 20 & 21, Sections B.1 & B.2
 *
 * Exports:
 * - `ChequeSide`: `"front" | "back"`
 * - `ChequeSlotProps`: `{ side, uri, onPress, disabled? }`
 * - `ChequeSlot`: renders either the empty scan prompt ("Front" / "Back" with
 *   "Scan front" / "Scan back" pill) or the captured photo thumbnail with a
 *   green check label (`#15803D` on `#E8F5EC`) and "Retake" link.
 */

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export type ChequeSide = "front" | "back";

export type ChequeSlotProps = {
  side: ChequeSide;
  uri: string | null;
  onPress: () => void;
  disabled?: boolean;
};

export function ChequeSlot({
  side,
  uri,
  onPress,
  disabled = false,
}: ChequeSlotProps) {
  const sideLabel = side === "front" ? "Front" : "Back";
  const actionLabel = side === "front" ? "Scan front" : "Scan back";
  const hasPhoto = typeof uri === "string" && uri.trim().length > 0;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={
        hasPhoto
          ? `${sideLabel} cheque photo taken. Tap to retake.`
          : `${actionLabel} of cheque`
      }
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.card,
        hasPhoto ? styles.cardCaptured : styles.cardEmpty,
        pressed && !disabled && styles.cardPressed,
        disabled && styles.cardDisabled,
      ]}
    >
      {hasPhoto ? (
        <View style={styles.capturedBody}>
          <Image
            source={{ uri }}
            style={styles.thumbnail}
            resizeMode="cover"
            accessibilityLabel={`${sideLabel} cheque preview`}
          />
          <View style={styles.statusRow}>
            <Text style={styles.capturedLabel}>✓ {sideLabel}</Text>
            <Text style={styles.retakeText}>Retake</Text>
          </View>
        </View>
      ) : (
        <View style={styles.emptyBody}>
          <View style={styles.cameraBadge}>
            <View style={styles.cameraBodyIcon}>
              <View style={styles.cameraLensIcon} />
            </View>
          </View>
          <Text style={styles.emptyTitle}>{sideLabel}</Text>
          <View style={styles.scanPill}>
            <Text style={styles.scanPillText}>{actionLabel}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    minHeight: 156,
    justifyContent: "space-between",
  },
  cardEmpty: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D5DEE4",
  },
  cardCaptured: {
    backgroundColor: "#E8F5EC",
    borderColor: "#15803D",
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardDisabled: {
    opacity: 0.55,
  },
  emptyBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cameraBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBodyIcon: {
    width: 22,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraLensIcon: {
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: "#0F766E",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#10212B",
  },
  scanPill: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#0F766E",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  scanPillText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F766E",
  },
  capturedBody: {
    flex: 1,
    justifyContent: "space-between",
    gap: 10,
  },
  thumbnail: {
    width: "100%",
    height: 92,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  statusRow: {
    alignItems: "center",
    gap: 2,
  },
  capturedLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#15803D",
  },
  retakeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F766E",
  },
});
