import axios, { AxiosError } from "axios";
import { API_URL } from "@constants/main";
import type { ApiError } from "@typeDefs/api";

export const TOKEN_KEY = "prospekt.token";

const api = axios.create({
  baseURL: `${API_URL.replace(/\/$/, "")}/api`,
  headers: { Accept: "application/json" },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

/** Human readable message for any API / network error. */
export const errorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiError | undefined;
    if (data?.error) {
      return data.error;
    }
    if (!error.response) {
      return "The API cannot be reached. Is it running?";
    }
    return `Request failed (${error.response.status}).`;
  }
  return "Something went wrong.";
};

export const fieldErrors = (error: unknown): Record<string, string> => {
  if (error instanceof AxiosError) {
    return (error.response?.data as ApiError | undefined)?.fields ?? {};
  }
  return {};
};

export default api;
