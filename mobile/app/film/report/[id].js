import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import AppScreen from "../../../components/AppScreen";
import PrimaryButton from "../../../components/PrimaryButton";
import SectionCard from "../../../components/SectionCard";
import StatusBadge from "../../../components/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../../../components/ScreenState";
import { getFilm, getFilmReport, getFilmStatus } from "../../../services/filmService";
import { colors, spacing } from "../../../constants/theme";

const titleize = (value) => String(value || "")
  .replace(/([a-z])([A-Z])/g, "$1 $2")
  .replace(/[_-]+/g, " ")
  .replace(/\b\w/g, (letter) => letter.toUpperCase());

const hasValue = (value) => value !== null && value !== undefined && value !== "" && (!Array.isArray(value) || value.length > 0);
const list = (value) => Array.isArray(value) ? value.filter(hasValue) : hasValue(value) ? [value] : [];

function flatten(value, path = "", output = [], depth = 0) {
  if (output.length >= 60 || depth > 4 || !hasValue(value)) return output;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    output.push({ key: path || "Value", value: String(value) });
  } else if (Array.isArray(value)) {
    if (value.every((item) => typeof item === "string" || typeof item === "number")) output.push({ key: path || "Values", value: value.join(", ") });
    else value.forEach((item, index) => flatten(item, `${path}[${index + 1}]`, output, depth + 1));
  } else if (typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => flatten(child, path ? `${path}.${key}` : key, output, depth + 1));
  }
  return output;
}

function ScoreBar({ label, score }) {
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  const percent = score <= 1 ? score * 100 : score <= 10 ? score * 10 : Math.min(score, 100);
  return <View style={styles.scoreRow}><View style={styles.scoreHead}><Text style={styles.scoreLabel}>{titleize(label)}</Text><Text style={styles.scoreValue}>{score}</Text></View><View style={styles.track}><View style={[styles.bar, { width: `${Math.max(0, percent)}%` }]} /></View></View>;
}

function BulletList({ values, emptyLabel }) {
  const items = list(values);
  if (!items.length) return emptyLabel ? <Text style={styles.muted}>{emptyLabel}</Text> : null;
  return <View>{items.map((item, index) => <View key={`${String(item)}-${index}`} style={styles.bulletRow}><Text style={styles.bullet}>•</Text><Text style={styles.body}>{typeof item === "string" ? item : JSON.stringify(item)}</Text></View>)}</View>;
}

function DetailRows({ entries }) {
  const visible = entries.filter((entry) => hasValue(entry.value));
  if (!visible.length) return null;
  return <View>{visible.map((entry) => <View key={entry.label} style={styles.detailRow}><Text style={styles.detailLabel}>{entry.label}</Text><Text style={styles.detailValue}>{Array.isArray(entry.value) ? entry.value.join(", ") : String(entry.value)}</Text></View>)}</View>;
}

function PointCards({ points, kind }) {
  if (!Array.isArray(points) || !points.length) return null;
  return <View style={styles.pointList}>{points.map((point, index) => {
    const time = point.timestamp_range || [point.timestamp_start, point.timestamp_end].filter(Boolean).join(" – ");
    const description = point.scene_description || point.what_works || point.primary_issue || point.reason;
    const insight = point.why_it_works || point.improvement_area || point.recommendation || point.audience_effect;
    return <View style={styles.pointCard} key={`${kind}-${index}`}>
      <View style={styles.pointTop}><Text style={styles.pointKind}>{kind}</Text>{time ? <Text style={styles.timestamp}>{time}</Text> : null}</View>
      {description ? <Text style={styles.pointDescription}>{description}</Text> : null}
      {typeof point.scene_score === "number" ? <ScoreBar label="Scene score" score={point.scene_score} /> : null}
      {insight ? <Text style={styles.body}>{insight}</Text> : null}
    </View>;
  })}</View>;
}

function RawDataRows({ data, term }) {
  const values = flatten(data).filter((entry) => !term || new RegExp(term, "i").test(entry.key) || new RegExp(term, "i").test(entry.value));
  if (!values.length) return null;
  return <View>{values.slice(0, 30).map((entry, index) => <View style={styles.detailRow} key={`${entry.key}-${index}`}><Text style={styles.detailLabel}>{titleize(entry.key.split(".").pop())}</Text><Text style={styles.detailValue}>{entry.value}</Text></View>)}</View>;
}

export default function AnalysisReportScreen() {
  const { id } = useLocalSearchParams();
  const filmId = Array.isArray(id) ? id[0] : id;
  const [film, setFilm] = useState(null);
  const [report, setReport] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!filmId) return;
    setLoading(true); setError("");
    try {
      const movie = await getFilm(filmId);
      setFilm(movie);
      const [statusResult, reportResult] = await Promise.allSettled([getFilmStatus(filmId), getFilmReport(filmId)]);
      if (statusResult.status === "fulfilled") setStatus(statusResult.value);
      if (reportResult.status === "fulfilled") setReport(reportResult.value);
      else if (movie.report) setReport(movie.report);
      else setError(reportResult.reason?.message || "Analysis report is not available yet.");
    } catch (err) {
      setError(err.message || "Analysis report could not be loaded.");
    } finally { setLoading(false); }
  }, [filmId]);
  useEffect(() => { load(); }, [load]);
  const summary = report?.executive_summary || {};
  const rating = typeof summary.overall_film_rating === "number" ? summary.overall_film_rating : typeof report?.raw_ml_predictions?.predicted_commercial_score === "number" ? report.raw_ml_predictions.predicted_commercial_score : film?.rating;
  const timeline = report?.scene_performance_timeline?.entries || [];
  const vfxData = useMemo(() => {
    if (!report) return [];
    return flatten({ raw_video_metrics: report.raw_video_metrics, vfx: report.vfx_analysis, inconsistencies: report.vfx_inconsistencies })
      .filter((entry) => /(vfx|inconsisten|artifact|continuity)/i.test(`${entry.key} ${entry.value}`));
  }, [report]);

  if (loading) return <AppScreen><LoadingState label="Retrieving stored analysis…" /></AppScreen>;
  if (!film) return <AppScreen><ErrorState message={error || "Film not found."} onRetry={load} /></AppScreen>;
  if (!report) {
    const processing = status?.processingStatus && status.processingStatus !== "COMPLETED" && status.processingStatus !== "FAILED";
    return <AppScreen><ScrollView contentContainerStyle={styles.centered}><StatusBadge status={status?.processingStatus || film.processingStatus} /><Text style={styles.pendingTitle}>{processing ? "Analysis in progress" : "No stored report"}</Text><Text style={styles.pendingText}>{processing ? `FilmyAI has completed ${status?.analysisProgress ?? film.analysisProgress}% of the backend pipeline. Refresh after it completes.` : error || "The backend has not returned an analysis report for this film."}</Text>{processing ? <View style={styles.pendingTrack}><View style={[styles.bar, { width: `${status?.analysisProgress ?? film.analysisProgress}%` }]} /></View> : null}<PrimaryButton label="Refresh report" onPress={load} style={styles.refresh} /></ScrollView></AppScreen>;
  }

  const commercial = report.commercial_analysis || {};
  const creative = report.creative_technical_assessment || {};
  const cinematography = report.cinematography_analysis || {};
  const recommendations = report.strategic_recommendations || {};
  const castItems = report.cast_performance?.cast_items || [];
  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>FILMYAI · STORED INTELLIGENCE REPORT</Text>
        <Text style={styles.title}>{report.film_title || summary.film_title || film.title}</Text>
        <Text style={styles.meta}>{film.genre} · {film.director} · {film.budget}</Text>
        <View style={styles.heroMetrics}>
          {typeof rating === "number" ? <View style={styles.ratingPanel}><Text style={styles.ratingValue}>★ {rating}</Text><Text style={styles.metricLabel}>FILM RATING</Text></View> : null}
          {summary.commercial_tier ? <View style={styles.tierPanel}><Text style={styles.tierValue}>{summary.commercial_tier}</Text><Text style={styles.metricLabel}>RATING CATEGORY</Text></View> : null}
        </View>

        {(summary.logline || summary.commercial_verdict || summary.key_thesis || summary.confidence_limitations) ? <SectionCard title="AI final report" subtitle="Executive summary generated by the stored analysis.">
          {summary.logline ? <Text style={styles.logline}>{summary.logline}</Text> : null}
          {summary.commercial_verdict ? <Text style={styles.callout}>{summary.commercial_verdict}</Text> : null}
          {summary.key_thesis ? <Text style={styles.body}>{summary.key_thesis}</Text> : null}
          {summary.confidence_limitations ? <Text style={styles.note}>Limitations: {summary.confidence_limitations}</Text> : null}
        </SectionCard> : null}

        <SectionCard title="Film information" style={styles.section}>
          <DetailRows entries={[{ label: "Director", value: film.director }, { label: "Production houses", value: film.productionHouses }, { label: "Cast", value: film.casting }, { label: "Budget", value: film.budget }, { label: "Status", value: film.processingStatus }]} />
        </SectionCard>

        {timeline.length ? <SectionCard title="Scene-by-scene analysis" subtitle={`${timeline.length} stored scene evaluation${timeline.length === 1 ? "" : "s"}.`} style={styles.section}>
          {timeline.map((scene, index) => <View key={`${scene.timestamp_range || scene.timestamp_start}-${index}`} style={styles.sceneRow}><View style={styles.sceneHeading}><Text style={styles.sceneNumber}>SCENE {index + 1}</Text><Text style={styles.timestamp}>{scene.timestamp_range || [scene.timestamp_start, scene.timestamp_end].filter(Boolean).join(" – ")}</Text></View>{scene.dominant_category ? <Text style={styles.sceneCategory}>{scene.dominant_category}</Text> : null}{typeof scene.scene_score === "number" ? <ScoreBar label="Scene score" score={scene.scene_score} /> : null}{scene.visual_evidence ? <Text style={styles.body}>Visual: {scene.visual_evidence}</Text> : null}{scene.acoustic_evidence ? <Text style={styles.body}>Audio: {scene.acoustic_evidence}</Text> : null}{scene.pacing_label ? <Text style={styles.note}>Pacing: {scene.pacing_label}</Text> : null}</View>)}
        </SectionCard> : null}

        {(report.key_scene_highlights?.length || report.film_high_points?.length || report.film_medium_points?.length || report.film_low_points?.length) ? <SectionCard title="Scene highlights and findings" style={styles.section}>
          {report.key_scene_highlights?.length ? <PointCards points={report.key_scene_highlights.map((item) => ({ ...item, scene_description: item.visual_significance, why_it_works: item.narrative_impact }))} kind="Highlight" /> : null}
          <PointCards points={report.film_high_points} kind="High point" />
          <PointCards points={report.film_medium_points} kind="Opportunity" />
          <PointCards points={report.film_low_points} kind="Issue" />
        </SectionCard> : null}

        {vfxData.length ? <SectionCard title="VFX and continuity detection" subtitle="Only stored VFX, artifact, and continuity signals are shown." style={styles.section}>
          {vfxData.map((entry, index) => <View style={styles.detailRow} key={`${entry.key}-${index}`}><Text style={styles.detailLabel}>{titleize(entry.key.split(".").pop())}</Text><Text style={styles.detailValue}>{entry.value}</Text></View>)}
        </SectionCard> : null}

        {castItems.length ? <SectionCard title="Actor performance analysis" subtitle={report.cast_performance?.overall_cast_assessment || undefined} style={styles.section}>
          {castItems.map((actor, index) => <View style={styles.actor} key={`${actor.actor_name}-${index}`}><View style={styles.actorHeader}><View><Text style={styles.actorName}>{actor.actor_name}</Text>{actor.character_name ? <Text style={styles.actorRole}>{actor.character_name}</Text> : null}</View>{typeof actor.overall_performance_score === "number" ? <Text style={styles.actorScore}>★ {actor.overall_performance_score}</Text> : null}</View>{Object.entries(actor.scores || {}).filter(([, value]) => typeof value === "number").map(([label, value]) => <ScoreBar key={label} label={label} score={value} />)}<BulletList values={actor.evidence} />{actor.improvement_notes ? <Text style={styles.note}>Notes: {actor.improvement_notes}</Text> : null}</View>)}
        </SectionCard> : null}

        {(commercial.box_office_outlook || commercial.primary_commercial_drivers?.length || commercial.key_risk_factors?.length || commercial.target_demographics?.length || commercial.franchise_and_ancillary_potential) ? <SectionCard title="Box-office and audience outlook" style={styles.section}>
          {commercial.box_office_outlook ? <Text style={styles.logline}>{commercial.box_office_outlook}</Text> : null}
          {commercial.primary_commercial_drivers?.length ? <><Text style={styles.subTitle}>Commercial drivers</Text><BulletList values={commercial.primary_commercial_drivers} /></> : null}
          {commercial.key_risk_factors?.length ? <><Text style={styles.subTitle}>Risk factors</Text><BulletList values={commercial.key_risk_factors} /></> : null}
          {commercial.target_demographics?.length ? <><Text style={styles.subTitle}>Target audience</Text><BulletList values={commercial.target_demographics} /></> : null}
          {commercial.franchise_and_ancillary_potential ? <Text style={styles.note}>{commercial.franchise_and_ancillary_potential}</Text> : null}
        </SectionCard> : null}

        {Object.values(cinematography).some(hasValue) ? <SectionCard title="Cinematography and sound" style={styles.section}><DetailRows entries={Object.entries(cinematography).map(([label, value]) => ({ label: titleize(label), value }))} /></SectionCard> : null}
        {(creative.key_strengths?.length || creative.key_weaknesses?.length || creative.thematic_and_narrative_cohesion) ? <SectionCard title="Creative assessment" style={styles.section}>{creative.key_strengths?.length ? <><Text style={styles.subTitle}>Strengths</Text><BulletList values={creative.key_strengths} /></> : null}{creative.key_weaknesses?.length ? <><Text style={styles.subTitle}>Weaknesses</Text><BulletList values={creative.key_weaknesses} /></> : null}{creative.thematic_and_narrative_cohesion ? <Text style={styles.note}>{creative.thematic_and_narrative_cohesion}</Text> : null}</SectionCard> : null}
        {(recommendations.post_production_guidance?.length || recommendations.marketing_and_positioning?.length || recommendations.theatrical_vs_streaming_recommendation) ? <SectionCard title="Strategic recommendations" style={styles.section}>{recommendations.post_production_guidance?.length ? <><Text style={styles.subTitle}>Post-production</Text><BulletList values={recommendations.post_production_guidance} /></> : null}{recommendations.marketing_and_positioning?.length ? <><Text style={styles.subTitle}>Marketing and positioning</Text><BulletList values={recommendations.marketing_and_positioning} /></> : null}{recommendations.theatrical_vs_streaming_recommendation ? <Text style={styles.note}>{recommendations.theatrical_vs_streaming_recommendation}</Text> : null}</SectionCard> : null}
        {Object.keys(report.raw_ml_predictions || {}).length ? <SectionCard title="Stored model predictions" subtitle="Raw values returned by the existing analysis report." style={styles.section}><RawDataRows data={report.raw_ml_predictions} /></SectionCard> : null}
        {Object.keys(report.raw_video_metrics || {}).length ? <SectionCard title="Stored video metrics" subtitle="Raw video-analysis values returned by the backend." style={styles.section}><RawDataRows data={report.raw_video_metrics} /></SectionCard> : null}
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: 46 },
  centered: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl },
  pendingTitle: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: spacing.lg, textAlign: "center" },
  pendingText: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: spacing.sm, textAlign: "center" },
  pendingTrack: { width: "100%", height: 8, borderRadius: 99, overflow: "hidden", backgroundColor: colors.surfaceRaised, marginTop: spacing.lg },
  refresh: { width: "100%", marginTop: spacing.lg },
  kicker: { color: colors.accent, fontSize: 10, fontWeight: "900", letterSpacing: 1.1 },
  title: { color: colors.text, fontSize: 29, fontWeight: "800", marginTop: 7 },
  meta: { color: colors.muted, marginTop: 5, fontSize: 13 },
  heroMetrics: { flexDirection: "row", gap: 10, marginVertical: spacing.lg },
  ratingPanel: { minWidth: 115, padding: spacing.md, borderRadius: 15, backgroundColor: "#F6B54618", borderColor: "#F6B54655", borderWidth: 1 },
  tierPanel: { flex: 1, padding: spacing.md, borderRadius: 15, backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1 },
  ratingValue: { color: colors.accent, fontSize: 23, fontWeight: "900" },
  tierValue: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: "800" },
  metricLabel: { color: colors.muted, fontSize: 9, fontWeight: "800", letterSpacing: 0.7, marginTop: 4 },
  section: { marginTop: spacing.md },
  logline: { color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: "600" },
  callout: { color: colors.accent, fontWeight: "800", marginTop: spacing.md, lineHeight: 21 },
  body: { color: colors.text, lineHeight: 21, fontSize: 14, flex: 1 },
  muted: { color: colors.muted, lineHeight: 20 },
  note: { color: colors.muted, lineHeight: 20, fontSize: 13, marginTop: spacing.sm },
  detailRow: { paddingVertical: 10, borderBottomColor: colors.border, borderBottomWidth: 1 },
  detailLabel: { color: colors.muted, fontWeight: "800", fontSize: 10, letterSpacing: 0.6, marginBottom: 4 },
  detailValue: { color: colors.text, fontSize: 14, lineHeight: 20 },
  sceneRow: { paddingVertical: spacing.md, borderBottomColor: colors.border, borderBottomWidth: 1 },
  sceneHeading: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  sceneNumber: { color: colors.accent, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 },
  timestamp: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  sceneCategory: { color: colors.text, fontSize: 14, fontWeight: "700", marginTop: 5, marginBottom: 3 },
  scoreRow: { marginTop: 9 },
  scoreHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  scoreLabel: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  scoreValue: { color: colors.accent, fontWeight: "800", fontSize: 11 },
  track: { height: 5, backgroundColor: colors.surfaceRaised, borderRadius: 10, overflow: "hidden" },
  bar: { height: "100%", backgroundColor: colors.accent, borderRadius: 10 },
  pointList: { marginTop: 3 },
  pointCard: { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 10 },
  pointTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  pointKind: { color: colors.accent, fontSize: 10, letterSpacing: 0.8, fontWeight: "900" },
  pointDescription: { color: colors.text, fontWeight: "700", lineHeight: 20, marginTop: 7, marginBottom: 3 },
  actor: { paddingVertical: spacing.md, borderBottomColor: colors.border, borderBottomWidth: 1 },
  actorHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  actorName: { color: colors.text, fontSize: 16, fontWeight: "800" },
  actorRole: { color: colors.muted, fontSize: 12, marginTop: 2 },
  actorScore: { color: colors.accent, fontWeight: "900", fontSize: 15 },
  subTitle: { color: colors.text, fontSize: 13, fontWeight: "800", marginTop: spacing.md, marginBottom: 6 },
  bulletRow: { flexDirection: "row", marginBottom: 7, paddingRight: 4 },
  bullet: { color: colors.accent, paddingRight: 8, lineHeight: 21 },
});
