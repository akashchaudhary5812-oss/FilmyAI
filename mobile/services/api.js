import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../constants/config";

export const AUTH_TOKEN_KEY = "filmyai_auth_token";
export const USER_KEY = "filmyai_user";

const api = axios.create({
  baseURL: API_BASE_URL,
  // The existing /api/All_movies response embeds stored reports and can be large.
  // This matches the website client's 60-second timeout.
  timeout: 60000,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.message) return Promise.reject(new Error(error.response.data.message));
    if (error.response?.data?.error) return Promise.reject(new Error(error.response.data.error));
    if (error.code === "ECONNABORTED") return Promise.reject(new Error("The FilmyAI server took too long to respond."));
    if (error.request) {
      return Promise.reject(
        new Error(`Unable to reach FilmyAI at ${API_BASE_URL}. Check the API URL and network connection.`)
      );
    }
    return Promise.reject(error instanceof Error ? error : new Error("The request could not be completed."));
  }
);

export default api;
