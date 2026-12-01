import { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import AppScreen from "../../components/AppScreen";
import AppLogo from "../../components/AppLogo";
import FilmCard from "../../components/FilmCard";
import PrimaryButton from "../../components/PrimaryButton";
import SectionCard from "../../components/SectionCard";
import { ErrorState, LoadingState, EmptyState } from "../../components/ScreenState";
import { listFilms } from "../../services/filmService";
import { getStoredUser } from "../../services/authService";
import { colors, spacing } from "../../constants/theme";

export default function DashboardScreen() {
  const [films, setFilms] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      const [items, profile] = await Promise.all([listFilms(), getStoredUser()]);
      setFilms(items);
      setUser(profile);
    } catch (err) {
      setError(err.message || "The film library could not be reached.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  if (loading) return <AppScreen><LoadingState label="Loading your film library…" /></AppScreen>;
  if (error) return <AppScreen><ErrorState message={error} onRetry={load} /></AppScreen>;

  const recent = films.slice(0, 4);
  const completed = films.filter((film) => film.processingStatus === "COMPLETED").length;
  return (
    <AppScreen>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} />} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroBrand}><AppLogo size={42} /><Text style={styles.eyebrow}>FILMY<Text style={styles.eyebrowAccent}>AI</Text> · INTELLIGENCE</Text></View>
          <Text style={styles.welcome}>Welcome{user?.username ? `, ${user.username}` : ""}.</Text>
          <Text style={styles.heroText}>Explore your stored analyses, scene evidence, and commercial insights.</Text>
          <PrimaryButton label="Upload a film" onPress={() => router.push("/upload")} style={styles.heroButton} />
        </View>

        <View style={styles.metrics}>
          <SectionCard style={styles.metric}><Text style={styles.metricValue}>{films.length}</Text><Text style={styles.metricLabel}>UPLOADED FILMS</Text></SectionCard>
          <SectionCard style={styles.metric}><Text style={styles.metricValue}>{completed}</Text><Text style={styles.metricLabel}>REPORTS READY</Text></SectionCard>
        </View>

        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent films</Text><Text style={styles.link} onPress={() => router.push("/history")}>See all</Text></View>
        {recent.length ? recent.map((film) => <FilmCard key={film.id} film={film} onPress={() => router.push(`/film/${film.id}`)} />) : <EmptyState title="No films yet" message="Upload a film from your device to begin analysis." actionLabel="Upload film" onAction={() => router.push("/upload")} />}
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl },
  hero: { borderRadius: 22, overflow: "hidden", padding: spacing.lg, backgroundColor: colors.surfaceRaised, borderColor: "#76531A", borderWidth: 1, marginBottom: spacing.lg },
  heroBrand: { flexDirection: "row", alignItems: "center", gap: 10 },
  eyebrow: { color: colors.text, fontSize: 11, fontWeight: "900", letterSpacing: 1.25 },
  eyebrowAccent: { color: colors.accent },
  welcome: { color: colors.text, fontSize: 29, fontWeight: "800", marginTop: spacing.sm },
  heroText: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 7, maxWidth: 285 },
  heroButton: { alignSelf: "flex-start", marginTop: spacing.lg },
  metrics: { flexDirection: "row", gap: 12, marginBottom: spacing.xl },
  metric: { flex: 1, padding: spacing.md },
  metricValue: { color: colors.accent, fontSize: 29, fontWeight: "800" },
  metricLabel: { color: colors.muted, fontSize: 10, fontWeight: "800", marginTop: 3, letterSpacing: 0.5 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: spacing.sm },
  sectionTitle: { color: colors.text, fontWeight: "800", fontSize: 20 },
  link: { color: colors.accent, fontSize: 13, fontWeight: "700" },
});
