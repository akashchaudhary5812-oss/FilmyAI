import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import PrimaryButton from "./PrimaryButton";
import { colors, spacing } from "../constants/theme";

export function LoadingState({ label = "Loading FilmyAI…" }) {
  return <View style={styles.wrap}><ActivityIndicator color={colors.accent} size="large" /><Text style={styles.text}>{label}</Text></View>;
}

export function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.icon}>◌</Text>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.text}>{message}</Text> : null}
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} style={styles.button} /> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  return <EmptyState title="Unable to load" message={message} actionLabel={onRetry ? "Try again" : undefined} onAction={onRetry} />;
}

const styles = StyleSheet.create({
  wrap: { minHeight: 230, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xl },
  icon: { color: colors.accent, fontSize: 36, marginBottom: spacing.sm },
  title: { color: colors.text, fontSize: 18, fontWeight: "700", textAlign: "center", marginBottom: spacing.sm },
  text: { color: colors.muted, fontSize: 14, textAlign: "center", lineHeight: 21 },
  button: { marginTop: spacing.lg, minWidth: 130 },
});
