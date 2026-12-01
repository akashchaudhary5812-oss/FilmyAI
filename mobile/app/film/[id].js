import { useCallback, useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import AppScreen from "../../components/AppScreen";
import PrimaryButton from "../../components/PrimaryButton";
import SectionCard from "../../components/SectionCard";
import StatusBadge from "../../components/StatusBadge";
import VideoPlayer from "../../components/VideoPlayer";
import { ErrorState, LoadingState } from "../../components/ScreenState";
import { getFilm, getFilmStatus } from "../../services/filmService";
import { colors, spacing } from "../../constants/theme";

const displayDate = (value) => {
  const date = new Date(value);
  return value && !Number.isNaN(date.valueOf()) ? date.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "Not available";
};

export default function FilmDetailScreen() {
  const { id } = useLocalSearchParams();
  const filmId = Array.isArray(id) ? id[0] : id;
  const [film, setFilm] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    if (!filmId) return;
    setLoading(true); setError("");
    try {
      const movie = await getFilm(filmId);
      setFilm(movie);
      try { setStatus(await getFilmStatus(filmId)); } catch { /* Movie metadata remains useful if status polling is unavailable. */ }
    } catch (err) { setError(err.message || "The film could not be loaded."); }
    finally { setLoading(false); }
  }, [filmId]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <AppScreen><LoadingState label="Loading film…" /></AppScreen>;
  if (error || !film) return <AppScreen><ErrorState message={error || "Film not found."} onRetry={load} /></AppScreen>;
  const progress = status?.analysisProgress ?? film.analysisProgress;
  const activeStatus = status?.processingStatus || film.processingStatus;
  const videoUri = film.streamUrl || film.videoUrl;

  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content}>
        {film.thumbnailUrl ? <Image source={{ uri: film.thumbnailUrl }} style={styles.banner} /> : <View style={styles.bannerFallback}><Text style={styles.fallbackTitle}>{film.title}</Text></View>}
        <View style={styles.titleRow}><View style={styles.titleContent}><Text style={styles.title}>{film.title}</Text><Text style={styles.subtitle}>{film.genre} · Uploaded {displayDate(film.createdAt)}</Text></View>{film.rating !== null ? <View style={styles.rating}><Text style={styles.ratingValue}>★ {film.rating}</Text><Text style={styles.ratingLabel}>RATING</Text></View> : null}</View>
        <StatusBadge status={activeStatus} />

        <SectionCard title="Video player" style={styles.section}><VideoPlayer uri={videoUri} /></SectionCard>
        <SectionCard title="Analysis status" subtitle={film.processingError || "This status is read from the existing analysis pipeline."} style={styles.section}>
          <View style={styles.progressHeader}><Text style={styles.progressLabel}>{String(activeStatus).replace(/_/g, " ")}</Text><Text style={styles.progressLabel}>{progress}%</Text></View>
          <View style={styles.track}><View style={[styles.bar, { width: `${Math.max(0, Math.min(100, progress))}%` }]} /></View>
          <PrimaryButton label={activeStatus === "COMPLETED" ? "View analysis report" : "Open analysis monitor"} onPress={() => router.push(`/film/report/${film.id}`)} style={styles.reportButton} />
        </SectionCard>
        <SectionCard title="Film information" style={styles.section}>
          <Info label="DIRECTOR" value={film.director} />
          <Info label="PRODUCTION" value={film.productionHouses.join(", ") || "Not listed"} />
          <Info label="CAST" value={film.casting} />
          <Info label="BUDGET" value={film.budget} />
          {film.summary ? <Info label="SUMMARY" value={film.summary} /> : null}
        </SectionCard>
      </ScrollView>
    </AppScreen>
  );
}

function Info({ label, value }) { return <View style={styles.infoRow}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>; }

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: 42 },
  banner: { width: "100%", height: 190, borderRadius: 18, backgroundColor: colors.surfaceRaised },
  bannerFallback: { height: 190, borderRadius: 18, backgroundColor: colors.surfaceRaised, justifyContent: "flex-end", padding: spacing.lg, borderColor: colors.border, borderWidth: 1 },
  fallbackTitle: { color: colors.text, fontSize: 26, fontWeight: "800" },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginVertical: spacing.md },
  titleContent: { flex: 1, paddingRight: spacing.sm },
  title: { color: colors.text, fontSize: 27, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  rating: { paddingLeft: 12, alignItems: "flex-end" },
  ratingValue: { color: colors.accent, fontSize: 18, fontWeight: "800" },
  ratingLabel: { color: colors.muted, fontSize: 9, fontWeight: "800", marginTop: 2 },
  section: { marginTop: spacing.md },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressLabel: { color: colors.muted, fontSize: 13, fontWeight: "700" },
  track: { height: 8, backgroundColor: colors.surfaceRaised, borderRadius: 99, overflow: "hidden" },
  bar: { height: "100%", backgroundColor: colors.accent, borderRadius: 99 },
  reportButton: { marginTop: spacing.md },
  infoRow: { paddingVertical: 11, borderBottomColor: colors.border, borderBottomWidth: 1 },
  infoLabel: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 0.8, marginBottom: 4 },
  infoValue: { color: colors.text, fontSize: 14, lineHeight: 20 },
});
