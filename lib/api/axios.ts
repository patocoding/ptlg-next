import axios from "axios";
import { clearAuth, getToken } from "@/lib/auth/token";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7268";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      clearAuth();
    }

    return Promise.reject(error);
  },
);
