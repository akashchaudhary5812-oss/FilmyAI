import { Image, StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

export default function AppLogo({ size = 44, style }) {
  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: Math.round(size * 0.28) }, style]}>
      <Image source={require("../assets/filmyai-app-icon.png")} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
    backgroundColor: colors.background,
    borderColor: "#F6B54666",
    borderWidth: 1,
    shadowColor: "#F6B546",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  image: { width: "100%", height: "100%" },
});
