import * as SecureStore from "expo-secure-store";
import api, { AUTH_TOKEN_KEY, USER_KEY } from "./api";

export async function login({ email, password }) {
  const response = await api.post("/api/auth/login", { email: email.trim(), password });
  const { token, user, message } = response.data;
  if (!token) throw new Error("The server did not return a login token.");
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
  if (user) await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  return { message, user };
}

export async function getStoredUser() {
  const raw = await SecureStore.getItemAsync(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function hasStoredSession() {
  return Boolean(await SecureStore.getItemAsync(AUTH_TOKEN_KEY));
}

export async function logout() {
  await Promise.all([
    SecureStore.deleteItemAsync(AUTH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}
