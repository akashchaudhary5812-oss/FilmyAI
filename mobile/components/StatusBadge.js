import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

const statusColor = (status) => {
  if (status === "COMPLETED") return colors.success;
  if (status === "FAILED") return colors.danger;
  return colors.warning;
};

export default function StatusBadge({ status = "PENDING" }) {
  const color = statusColor(status);
  return (
    <View style={[styles.badge, { borderColor: `${color}66`, backgroundColor: `${color}18` }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{String(status).replace(/_/g, " ")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderWidth: 1, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  label: { fontWeight: "700", fontSize: 10, letterSpacing: 0.4 },
});
