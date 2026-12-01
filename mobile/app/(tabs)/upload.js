import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import AppScreen from "../../components/AppScreen";
import PrimaryButton from "../../components/PrimaryButton";
import SectionCard from "../../components/SectionCard";
import { uploadFilm } from "../../services/filmService";
import { colors, spacing } from "../../constants/theme";

const genres = ["Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Thriller", "Other"];
const initialMetadata = { title: "", director: "", productionHouses: "", casting: "", budget: "", genre: "Drama", summary: "" };

function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted} keyboardType={keyboardType} multiline={multiline} style={[styles.input, multiline && styles.multiline]} /></View>;
}

export default function UploadScreen() {
  const [video, setVideo] = useState(null);
  const [metadata, setMetadata] = useState(initialMetadata);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const set = (key) => (value) => setMetadata((current) => ({ ...current, [key]: value }));

  const pickVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "video/*", copyToCacheDirectory: true, multiple: false });
      if (!result.canceled && result.assets?.[0]) setVideo(result.assets[0]);
    } catch (error) {
      Alert.alert("Cannot select video", error.message || "Please try again.");
    }
  };
  const submit = async () => {
    const missing = ["title", "director", "productionHouses", "casting", "budget"].filter((key) => !metadata[key].trim());
    if (!video) return Alert.alert("Video required", "Choose a video file to upload.");
    if (missing.length) return Alert.alert("Missing information", "Film title, director, production house, cast, and budget are required by the existing FilmyAI API.");
    setUploading(true); setProgress(0);
    try {
      const film = await uploadFilm({ video, metadata, onProgress: setProgress });
      Alert.alert("Upload started", "The film was uploaded and FilmyAI has started its analysis pipeline.", [{ text: "View film", onPress: () => router.replace(`/film/${film.id}`) }]);
    } catch (error) {
      Alert.alert("Upload failed", error.message || "The film could not be uploaded.");
    } finally { setUploading(false); }
  };

  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Upload a film</Text>
        <Text style={styles.intro}>Your video and metadata are sent to the existing FilmyAI upload endpoint. Analysis runs in the backend.</Text>
        <SectionCard title="Video file" subtitle="MP4, MOV, WEBM, AVI, MKV or MPEG accepted by the backend.">
          <Pressable onPress={pickVideo} style={({ pressed }) => [styles.picker, pressed && styles.pressed]}>
            <Text style={styles.pickerIcon}>↑</Text>
            <Text style={styles.pickerTitle}>{video ? video.name : "Select a video"}</Text>
            <Text style={styles.pickerNote}>{video?.size ? `${(video.size / 1024 / 1024).toFixed(1)} MB` : "Choose from this Android device"}</Text>
          </Pressable>
        </SectionCard>
        <SectionCard title="Film metadata" subtitle="These fields match the existing backend upload requirements." style={styles.metadata}>
          <Field label="FILM TITLE" value={metadata.title} onChangeText={set("title")} placeholder="Film title" />
          <Field label="DIRECTOR" value={metadata.director} onChangeText={set("director")} placeholder="Director name" />
          <Field label="PRODUCTION HOUSES" value={metadata.productionHouses} onChangeText={set("productionHouses")} placeholder="Comma-separated names" />
          <Field label="CASTING" value={metadata.casting} onChangeText={set("casting")} placeholder="Comma-separated names" />
          <Field label="BUDGET" value={metadata.budget} onChangeText={set("budget")} placeholder="e.g. ₹20 crore" keyboardType="default" />
          <Text style={styles.label}>GENRE</Text>
          <View style={styles.genreGrid}>{genres.map((genre) => <Pressable key={genre} onPress={() => setMetadata((current) => ({ ...current, genre }))} style={[styles.genre, metadata.genre === genre && styles.genreActive]}><Text style={[styles.genreText, metadata.genre === genre && styles.genreTextActive]}>{genre}</Text></Pressable>)}</View>
          <Field label="SUMMARY (OPTIONAL)" value={metadata.summary} onChangeText={set("summary")} placeholder="Short synopsis for the analysis pipeline" multiline />
        </SectionCard>
        {uploading ? <View style={styles.progressWrap}><View style={styles.progressTrack}><View style={[styles.progress, { width: `${progress}%` }]} /></View><Text style={styles.progressText}>{progress}% uploaded</Text></View> : null}
        <PrimaryButton label={uploading ? "Uploading…" : "Upload and analyze"} loading={uploading} onPress={submit} style={styles.submit} />
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: 44 },
  heading: { color: colors.text, fontSize: 27, fontWeight: "800" },
  intro: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 6, marginBottom: spacing.lg },
  picker: { minHeight: 135, borderStyle: "dashed", borderColor: "#A27A32", borderWidth: 1, borderRadius: 14, backgroundColor: "#F6B5460D", justifyContent: "center", alignItems: "center", padding: spacing.md },
  pressed: { opacity: 0.75 },
  pickerIcon: { color: colors.accent, fontSize: 28, fontWeight: "300" },
  pickerTitle: { color: colors.text, fontWeight: "700", marginTop: 6, textAlign: "center" },
  pickerNote: { color: colors.muted, fontSize: 12, marginTop: 4, textAlign: "center" },
  metadata: { marginTop: spacing.md },
  field: { marginBottom: spacing.md },
  label: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 0.9, marginBottom: 7 },
  input: { minHeight: 46, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, backgroundColor: colors.background, fontSize: 14 },
  multiline: { minHeight: 90, paddingTop: 12, textAlignVertical: "top" },
  genreGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: spacing.md },
  genre: { paddingVertical: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 99 },
  genreActive: { backgroundColor: "#F6B54620", borderColor: colors.accent },
  genreText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  genreTextActive: { color: colors.accent },
  progressWrap: { marginTop: spacing.lg },
  progressTrack: { height: 7, borderRadius: 4, overflow: "hidden", backgroundColor: colors.surfaceRaised },
  progress: { height: "100%", backgroundColor: colors.accent },
  progressText: { color: colors.muted, textAlign: "right", fontSize: 12, marginTop: 5 },
  submit: { marginTop: spacing.lg },
});
