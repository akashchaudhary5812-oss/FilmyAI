import Constants from "expo-constants";

const configuredUrl =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.apiBaseUrl ||
  // 10.0.2.2 is Android Emulator's route to the computer running Express.
  "http://10.0.2.2:3000";

export const API_BASE_URL = configuredUrl.replace(/\/$/, "");

export function resolveMediaUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) return trimmed;
  return `${API_BASE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}
