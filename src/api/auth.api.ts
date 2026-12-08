import { apiRequest } from "./client.js";

export type UserRole = "ADMIN" | "USER";

export interface AuthUser {
  id: string;
  nom: string;
  prenom?: string | null;
  email: string;
  telephone?: string | null;
  role: UserRole;
  estAgriculteur: boolean;
  estActif?: boolean;
  photoUrl?: string | null;
  adresse?: string | null;
}

export interface LoginPayload {
  email: string;
  motDePasse: string;
}

export interface RegisterPayload {
  nom: string;
  prenom?: string;
  email: string;
  telephone?: string;
  motDePasse: string;
  estAgriculteur: boolean;
  adresse?: string;
}

interface AuthRawResponse {
  token?: string;
  accessToken?: string;
  user?: AuthUser;
  utilisateur?: AuthUser;
}

function normalizeAuthResponse(raw: AuthRawResponse): {
  token: string;
  user: AuthUser;
} {
  const token = raw.token || raw.accessToken;
  const user = raw.user || raw.utilisateur;
  if (!token || !user) {
    throw new Error("Réponse d'authentification incomplète reçue du serveur.");
  }
  return { token, user };
}

export async function loginApi(payload: LoginPayload) {
  const raw = await apiRequest<AuthRawResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeAuthResponse(raw);
}

export async function registerApi(payload: RegisterPayload) {
  const raw = await apiRequest<AuthRawResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeAuthResponse(raw);
}

export async function getCurrentUserApi(token?: string) {
  const raw = await apiRequest<{ user?: AuthUser; utilisateur?: AuthUser }>(
    "/api/auth/me",
    token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined
  );
  const user = raw.user || raw.utilisateur;
  if (!user) {
    throw new Error("Utilisateur introuvable.");
  }
  return user;
}

export function requestPasswordReset(email: string) {
  return apiRequest<unknown>("/api/password-reset/forgot", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, motDePasse: string) {
  return apiRequest<unknown>("/api/password-reset/reset", {
    method: "POST",
    body: JSON.stringify({ token, motDePasse }),
  });
}