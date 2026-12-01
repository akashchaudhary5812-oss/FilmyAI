import { StyleSheet, Text, View } from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { colors } from "../constants/theme";

function Player({ uri }) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
  });
  return <VideoView style={styles.video} player={player} nativeControls allowsFullscreen contentFit="contain" />;
}

export default function VideoPlayer({ uri }) {
  if (!uri) return <View style={styles.unavailable}><Text style={styles.message}>A playable video URL is not available for this film.</Text></View>;
  return <Player uri={uri} />;
}

const styles = StyleSheet.create({
  video: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000", borderRadius: 14 },
  unavailable: { minHeight: 130, borderRadius: 14, backgroundColor: colors.surfaceRaised, justifyContent: "center", alignItems: "center", padding: 20 },
  message: { color: colors.muted, textAlign: "center", lineHeight: 20 },
});
