import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import AppScreen from "../../components/AppScreen";
import FilmCard from "../../components/FilmCard";
import { EmptyState, ErrorState, LoadingState } from "../../components/ScreenState";
import { listFilms } from "../../services/filmService";
import { colors, spacing } from "../../constants/theme";

export default function HistoryScreen() {
  const [films, setFilms] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    try { setError(""); setFilms(await listFilms()); }
    catch (err) { setError(err.message || "Film history could not be loaded."); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const visibleFilms = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return films;
    return films.filter((film) => [film.title, film.genre, film.director, film.casting].some((value) => String(value).toLowerCase().includes(term)));
  }, [films, query]);

  if (loading) return <AppScreen><LoadingState label="Loading film history…" /></AppScreen>;
  if (error) return <AppScreen><ErrorState message={error} onRetry={load} /></AppScreen>;
  return (
    <AppScreen>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} />} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Film history</Text>
        <Text style={styles.subheading}>{films.length} uploaded film{films.length === 1 ? "" : "s"} stored in FilmyAI</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search title, director, genre…" placeholderTextColor={colors.muted} style={styles.search} />
        <View style={styles.list}>
          {visibleFilms.length ? visibleFilms.map((film) => <FilmCard key={film.id} film={film} onPress={() => router.push(`/film/${film.id}`)} />) : <EmptyState title={films.length ? "No matching films" : "No film history"} message={films.length ? "Try a different search term." : "Your uploaded films will appear here."} />}
        </View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xl },
  heading: { color: colors.text, fontSize: 27, fontWeight: "800" },
  subheading: { color: colors.muted, marginTop: 5, fontSize: 13 },
  search: { marginTop: spacing.lg, height: 48, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface },
  list: { marginTop: spacing.lg },
});
