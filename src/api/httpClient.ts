import axios, { AxiosError } from "axios";
import type { ApiValidationErrors } from "../types/domain";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://decameron-hotels-api.ddev.site/api/v1";

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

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
