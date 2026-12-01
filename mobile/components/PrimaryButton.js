import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../constants/theme";

export default function PrimaryButton({ label, onPress, loading, disabled, variant = "accent", style }) {
  const isDisabled = disabled || loading;
  const isOutline = variant === "outline";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isOutline ? styles.outline : styles.accent,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={isOutline ? colors.accent : colors.background} /> : <Text style={[styles.text, isOutline && styles.outlineText]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, paddingHorizontal: 16, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  accent: { backgroundColor: colors.accent },
  outline: { borderWidth: 1, borderColor: colors.accent, backgroundColor: "transparent" },
  text: { color: colors.background, fontSize: 14, fontWeight: "800" },
  outlineText: { color: colors.accent },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.82 },
});
