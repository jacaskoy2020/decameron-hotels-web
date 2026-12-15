import axios, { AxiosError } from "axios";
import type { ApiValidationErrors } from "../types/domain";

export const AUTH_TOKEN_KEY = "decameron_auth_token";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://decameron-hotels-api.ddev.site/api/v1";

let onUnauthorizedCallback: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedCallback = handler;
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // noop en entornos restringidos
  }
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

httpClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url || "";
      if (!requestUrl.includes("/auth/login")) {
        setStoredToken(null);
        onUnauthorizedCallback?.();
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown): ApiValidationErrors {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiValidationErrors>;
    if (axiosErr.response?.data) {
      return {
        message: axiosErr.response.data.message || "Error al procesar la solicitud.",
        errors: axiosErr.response.data.errors,
      };
    }
    if (axiosErr.code === "ECONNABORTED") {
      return {
        message:
          "El servidor está tardando en responder (posible inicio en frío). Intenta nuevamente en unos segundos.",
      };
    }
    return {
      message: "No fue posible conectar con el servidor API. Verifica tu conexión.",
    };
  }

  return { message: "Ocurrió un error inesperado." };
}
