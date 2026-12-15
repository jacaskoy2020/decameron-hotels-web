import { httpClient } from "./httpClient";
import type { AuthUser, LoginResponse } from "../types/domain";

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  const response = await httpClient.post<LoginResponse>("/auth/login", { email, password });
  return response.data;
}

export async function fetchMe(): Promise<AuthUser> {
  const response = await httpClient.get<{ data: AuthUser }>("/auth/me");
  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  await httpClient.post("/auth/logout");
}
