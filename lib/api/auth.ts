import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/lib/auth/types";
import { saveAuth } from "@/lib/auth/token";
import { api } from "./axios";

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/api/auth/login", payload);
  saveAuth(data.token, data.expiresAt, data.user);
  return data;
}

export async function register(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/api/auth/register", payload);
  saveAuth(data.token, data.expiresAt, data.user);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/api/users/me");
  return data;
}
