import { apiRequest } from "./client.js";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(
  /\/+$/,
  ""
);

export type ApiRecord = Record<string, unknown>;

export interface AnnouncementInput {
  nom: string;
  description: string;
  prix: number;
  unite?: string;
  localisation?: string;
  estDisponible?: boolean;
  categorieId: string;
}

export interface FinanceInput {
  libelle: string;
  montant: number;
  categorie?: string;
  description?: string;
  date?: string;
}

export interface CategoryInput {
  nom: string;
  description: string;
}

export interface AdminCreateInput {
  nom: string;
  prenom?: string;
  email: string;
  telephone?: string;
  motDePasse: string;
}

export function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as ApiRecord)
    : {};
}

export function asList(value: unknown, keys: string[]): ApiRecord[] {
  if (Array.isArray(value)) return value.map(asRecord);
  const record = asRecord(value);
  if (Array.isArray(record.data)) return record.data.map(asRecord);
  for (const key of keys) {
    if (Array.isArray(record[key])) return (record[key] as unknown[]).map(asRecord);
  }
  const data = asRecord(record.data);
  for (const key of keys) {
    if (Array.isArray(data[key])) return (data[key] as unknown[]).map(asRecord);
  }
  return [];
}

export function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function numeric(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function resolveApiAssetUrl(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    return new URL(value.trim(), `${API_BASE_URL}/`).toString();
  } catch {
    return "";
  }
}

export function getAnnouncementPhotos(value: unknown): Array<{ url: string; id: string }> {
  const product = asRecord(value);
  if (Array.isArray(product.photos)) {
    const photos = product.photos
      .map((photo) => {
        const record = asRecord(photo);
        return {
          url: resolveApiAssetUrl(record.url),
          id: text(record.id, text(record._id)),
          primary: record.estPrincipale === true,
        };
      })
      .filter((photo) => photo.url);
    photos.sort((first, second) => Number(second.primary) - Number(first.primary));
    if (photos.length) return photos.map(({ url, id }) => ({ url, id }));
  }

  const legacyImage = product.photoUrl ?? product.imageUrl ?? product.image ?? product.photo;
  const legacyUrl =
    typeof legacyImage === "string" ? legacyImage : asRecord(legacyImage).url;
  const url = resolveApiAssetUrl(legacyUrl);
  return url ? [{ url, id: "cover" }] : [];
}

function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && String(value).trim()) search.set(key, String(value));
  }
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const agricultureApi = {
  getDashboardOverview() {
    return apiRequest<unknown>("/api/dashboard/overview");
  },
  listDashboardUsers(params: Record<string, string | number | undefined> = {}) {
    return apiRequest<unknown>(`/api/dashboard/users${queryString(params)}`);
  },
  getDashboardUser(id: string) {
    return apiRequest<unknown>(`/api/dashboard/users/${encodeURIComponent(id)}`);
  },
  updateDashboardUserStatus(id: string, estActif: boolean) {
    return apiRequest<unknown>(`/api/dashboard/users/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ estActif }),
    });
  },
  updateDashboardUserRole(id: string, role: "ADMIN" | "USER") {
    return apiRequest<unknown>(`/api/dashboard/users/${encodeURIComponent(id)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  },
  createDashboardAdmin(input: AdminCreateInput) {
    return apiRequest<unknown>("/api/dashboard/admins", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  listDashboardAnnouncements(params: Record<string, string | number | undefined> = {}) {
    return apiRequest<unknown>(`/api/dashboard/annonces${queryString(params)}`);
  },
  listCategories() {
    return apiRequest<unknown>("/api/categories");
  },
  getCategory(id: string) {
    return apiRequest<unknown>(`/api/categories/${encodeURIComponent(id)}`);
  },
  createCategory(input: CategoryInput) {
    return apiRequest<unknown>("/api/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateCategory(id: string, input: CategoryInput) {
    return apiRequest<unknown>(`/api/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteCategory(id: string) {
    return apiRequest<unknown>(`/api/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
  listAnnouncements(params: Record<string, string | number | undefined> = {}) {
    return apiRequest<unknown>(`/api/annonces${queryString(params)}`);
  },
  getAnnouncement(id: string) {
    return apiRequest<unknown>(`/api/annonces/${encodeURIComponent(id)}`);
  },
  createAnnouncement(input: AnnouncementInput, photo?: File) {
    if (photo) {
      const body = new FormData();
      Object.entries(input).forEach(([key, value]) => {
        if (value !== undefined) body.append(key, String(value));
      });
      body.append("photo", photo);
      return apiRequest<unknown>("/api/annonces", { method: "POST", body });
    }
    return apiRequest<unknown>("/api/annonces", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateAnnouncement(id: string, input: Partial<AnnouncementInput>) {
    return apiRequest<unknown>(`/api/annonces/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteAnnouncement(id: string) {
    return apiRequest<unknown>(`/api/annonces/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
  getBalance(params: Record<string, string | undefined> = {}) {
    return apiRequest<unknown>(`/api/finances/bilan${queryString(params)}`);
  },
  listExpenses(params: Record<string, string | number | undefined> = {}) {
    return apiRequest<unknown>(`/api/finances/depenses${queryString(params)}`);
  },
  createExpense(input: FinanceInput) {
    return apiRequest<unknown>("/api/finances/depenses", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateExpense(id: string, input: FinanceInput) {
    return apiRequest<unknown>(`/api/finances/depenses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteExpense(id: string) {
    return apiRequest<unknown>(`/api/finances/depenses/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
  listIncome(params: Record<string, string | number | undefined> = {}) {
    return apiRequest<unknown>(`/api/finances/recettes${queryString(params)}`);
  },
  createIncome(input: FinanceInput) {
    return apiRequest<unknown>("/api/finances/recettes", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateIncome(id: string, input: FinanceInput) {
    return apiRequest<unknown>(`/api/finances/recettes/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteIncome(id: string) {
    return apiRequest<unknown>(`/api/finances/recettes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
  listConversations() {
    return apiRequest<unknown>("/api/conversations");
  },
  createConversation(input: {
    destinataireId: string;
    produitId?: string;
    messageInitial?: string;
  }) {
    return apiRequest<unknown>("/api/conversations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  listMessages(conversationId: string) {
    return apiRequest<unknown>(
      `/api/conversations/${encodeURIComponent(conversationId)}/messages`
    );
  },
  sendMessage(conversationId: string, contenu: string, image?: File) {
    if (image) {
      const body = new FormData();
      body.append("contenu", contenu);
      body.append("image", image);
      return apiRequest<unknown>(
        `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
        { method: "POST", body }
      );
    }
    return apiRequest<unknown>(
      `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
      { method: "POST", body: JSON.stringify({ contenu }) }
    );
  },
  deleteMessage(messageId: string) {
    return apiRequest<unknown>(
      `/api/conversations/messages/${encodeURIComponent(messageId)}`,
      { method: "DELETE" }
    );
  },
  listAssistantSessions() {
    return apiRequest<unknown>("/api/chatbot/sessions");
  },
  createAssistantSession(titre: string) {
    return apiRequest<unknown>("/api/chatbot/sessions", {
      method: "POST",
      body: JSON.stringify({ titre }),
    });
  },
  deleteAssistantSession(sessionId: string) {
    return apiRequest<unknown>(
      `/api/chatbot/sessions/${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
  },
  listAssistantMessages(sessionId: string) {
    return apiRequest<unknown>(
      `/api/chatbot/sessions/${encodeURIComponent(sessionId)}/messages`
    );
  },
  sendAssistantMessage(sessionId: string, contenu: string) {
    return apiRequest<unknown>(
      `/api/chatbot/sessions/${encodeURIComponent(sessionId)}/messages`,
      { method: "POST", body: JSON.stringify({ contenu }) }
    );
  },
  listReviews(farmerId: string) {
    return apiRequest<unknown>(`/api/avis/agriculteur/${encodeURIComponent(farmerId)}`);
  },
  createReview(input: { agriculteurId: string; note: number; commentaire?: string }) {
    return apiRequest<unknown>("/api/avis", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateReview(id: string, input: { note: number; commentaire?: string }) {
    return apiRequest<unknown>(`/api/avis/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteReview(id: string) {
    return apiRequest<unknown>(`/api/avis/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
