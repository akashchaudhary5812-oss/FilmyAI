import api from "./api";
import { resolveMediaUrl } from "../constants/config";

function modelRating(film) {
  const value = film?.report?.executive_summary?.overall_film_rating
    ?? film?.report?.raw_ml_predictions?.predicted_commercial_score
    ?? film?.rating;
  return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(1)) : null;
}

export function normalizeFilm(film) {
  const productionHouses = Array.isArray(film?.ProductionHouses)
    ? film.ProductionHouses
    : String(film?.ProductionHouses || "").split(",").map((name) => name.trim()).filter(Boolean);
  const media = resolveMediaUrl(film?.uploadFilm);
  const banner = resolveMediaUrl(film?.bannerImage) || resolveMediaUrl(film?.CastImage);

  return {
    id: film?._id,
    title: film?.FilmName || "Untitled film",
    director: film?.DirectorName || "Not listed",
    productionHouses,
    casting: film?.Casting || "Not listed",
    castMembers: film?.castMembers || [],
    budget: film?.Budget || "Not listed",
    genre: film?.Genre || "Not listed",
    summary: film?.Summary || "",
    script: film?.Script || "",
    createdAt: film?.createdAt || null,
    processingStatus: film?.processingStatus || "PENDING",
    analysisProgress: Number(film?.analysisProgress || 0),
    processingError: film?.processingError || null,
    rating: modelRating(film),
    thumbnailUrl: banner,
    videoUrl: media,
    streamUrl: resolveMediaUrl(film?.streamUrl),
    report: film?.report || null,
  };
}

export async function listFilms() {
  const response = await api.get("/api/All_movies");
  return (response.data?.movies || []).map(normalizeFilm);
}

export async function getFilm(id) {
  const response = await api.get(`/api/movie/${id}`);
  if (!response.data?.film) throw new Error("Film not found.");
  return normalizeFilm(response.data.film);
}

export async function getFilmStatus(id) {
  const response = await api.get(`/api/film/${id}/status`);
  return response.data;
}

export async function getFilmReport(id) {
  const response = await api.get(`/api/film/${id}/report`);
  if (!response.data?.report) throw new Error(response.data?.message || "No analysis report is available yet.");
  return response.data.report;
}

export async function uploadFilm({ video, metadata, onProgress }) {
  if (!video?.uri) throw new Error("Select a video file before uploading.");

  const formData = new FormData();
  formData.append("uploadFilm", {
    uri: video.uri,
    name: video.name || "film.mp4",
    type: video.mimeType || "video/mp4",
  });
  formData.append("FilmName", metadata.title.trim());
  formData.append("DirectorName", metadata.director.trim());
  formData.append("ProductionHouses", metadata.productionHouses.trim());
  formData.append("Casting", metadata.casting.trim());
  formData.append("Budget", metadata.budget.trim());
  formData.append("Genre", metadata.genre);
  if (metadata.summary.trim()) formData.append("Summary", metadata.summary.trim());

  const response = await api.post("/api/film/uploadFilm", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 0,
    onUploadProgress: (event) => {
      if (event.total && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    },
  });
  return normalizeFilm(response.data?.data);
}
