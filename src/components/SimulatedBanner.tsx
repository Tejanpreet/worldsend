import { StyleSheet, Text, View } from "react-native";

export function SimulatedBanner({
  text = "SIMULATED wallet — not real money.",
}: {
  text?: string;
}) {
  return (
    <View style={styles.banner}>
      <Text style={styles.icon}>ⓘ</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
  },
  icon: { color: "#7C4A03", fontSize: 18, fontWeight: "700" },
  text: { color: "#7C4A03", flex: 1, fontSize: 13, lineHeight: 18 },
});
