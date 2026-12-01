import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import StatusBadge from "./StatusBadge";
import { colors, spacing } from "../constants/theme";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "Date unavailable" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function FilmCard({ film, onPress, compact = false }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}>
      {film.thumbnailUrl ? <Image source={{ uri: film.thumbnailUrl }} style={styles.image} /> : <View style={[styles.image, styles.posterFallback]}><Text style={styles.posterText}>FILM</Text></View>}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{film.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>{film.genre} · {formatDate(film.createdAt)}</Text>
        <View style={styles.footer}>
          <StatusBadge status={film.processingStatus} />
          {film.rating !== null && film.rating !== undefined ? <Text style={styles.rating}>★ {film.rating}</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", borderRadius: 16, borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surface, padding: 10, marginBottom: 12 },
  compact: { width: 288, marginRight: 12, marginBottom: 0 },
  pressed: { opacity: 0.78 },
  image: { width: 80, height: 102, borderRadius: 10, backgroundColor: colors.surfaceRaised },
  posterFallback: { justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: colors.border },
  posterText: { color: colors.accent, fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  info: { flex: 1, marginLeft: spacing.sm, justifyContent: "space-between", paddingVertical: 2 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700", lineHeight: 21 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  rating: { color: colors.accent, fontWeight: "800", fontSize: 13 },
});
