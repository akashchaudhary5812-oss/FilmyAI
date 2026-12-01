import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import AppScreen from "../../components/AppScreen";
import AppLogo from "../../components/AppLogo";
import PrimaryButton from "../../components/PrimaryButton";
import { login } from "../../services/authService";
import { colors, spacing } from "../../constants/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await login({ email, password });
      router.replace("/dashboard");
    } catch (error) {
      Alert.alert("Login failed", error.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppScreen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.container}>
        <View style={styles.brandRow}>
          <AppLogo size={64} />
          <View><Text style={styles.brand}>FILMY<Text style={styles.brandAccent}>AI</Text></Text><Text style={styles.tagline}>Your cinematic intelligence studio</Text></View>
        </View>
        <View style={styles.form}>
          <Text style={styles.label}>EMAIL</Text>
          <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor={colors.muted} style={styles.input} />
          <Text style={styles.label}>PASSWORD</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" placeholderTextColor={colors.muted} style={styles.input} />
          <PrimaryButton label="Sign in" onPress={submit} loading={loading} style={styles.login} />
          <PrimaryButton label="Browse film intelligence" variant="outline" onPress={() => router.replace("/dashboard")} />
        </View>
        <Text style={styles.note}>Sign-in uses the existing FilmyAI authentication endpoint. Browsing reports does not require a new account.</Text>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", paddingHorizontal: spacing.xl },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  brand: { color: colors.text, fontSize: 31, fontWeight: "900", letterSpacing: 1 },
  brandAccent: { color: colors.accent },
  tagline: { color: colors.muted, fontSize: 13, marginTop: 4 },
  form: { marginTop: 42 },
  label: { color: colors.muted, fontSize: 11, fontWeight: "800", letterSpacing: 1, marginBottom: 7, marginTop: 15 },
  input: { minHeight: 50, color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 15 },
  login: { marginTop: spacing.lg, marginBottom: spacing.sm },
  note: { color: colors.muted, textAlign: "center", lineHeight: 19, fontSize: 12, marginTop: spacing.lg },
});
