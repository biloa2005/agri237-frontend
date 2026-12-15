import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUserApi,
  loginApi,
  registerApi,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
  type UserRole,
} from "../api/auth.api.js";
import { getStoredToken, setStoredToken } from "../api/client.js";

const USER_STORAGE_KEY = "agri_user";
export const AUTH_RETURN_STORAGE_KEY = "terrea_auth_return";

function getStoredUser(): AuthUser | null {
  const rawUser = localStorage.getItem(USER_STORAGE_KEY);
  if (!rawUser) return null;
  try {
    const user: unknown = JSON.parse(rawUser);
    if (
      user !== null &&
      typeof user === "object" &&
      "id" in user &&
      "nom" in user &&
      "role" in user &&
      ((user as { role: unknown }).role === "ADMIN" ||
        (user as { role: unknown }).role === "USER")
    ) {
      return user as AuthUser;
    }
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
  return null;
}

function setStoredUser(user: AuthUser | null): void {
  if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_STORAGE_KEY);
}

export function getRedirectPathByRole(role: UserRole): string {
  return role === "ADMIN" ? "/admin" : "/app";
}

export function getSafeReturnPath(path: unknown): string | null {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
    ? path
    : null;
}

export function getRequestedPath(state: unknown): string | null {
  if (!state || typeof state !== "object" || !("from" in state)) return null;
  const from = (state as { from?: { pathname?: unknown; search?: unknown; hash?: unknown } }).from;
  const pathname = getSafeReturnPath(from?.pathname);
  if (!pathname) return null;
  const search = typeof from?.search === "string" ? from.search : "";
  const hash = typeof from?.hash === "string" ? from.hash : "";
  return `${pathname}${search}${hash}`;
}

export function getPostAuthPath(state: unknown, role: UserRole): string {
  return getRequestedPath(state) ?? getRedirectPathByRole(role);
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  completeGoogleLogin: (token: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    getStoredToken() ? getStoredUser() : null
  );
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isLoading] = useState(false);

  const logout = useCallback(() => {
    setStoredToken(null);
    setStoredUser(null);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await loginApi(payload);
    setStoredToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await registerApi(payload);
    setStoredToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const completeGoogleLogin = useCallback(async (googleToken: string) => {
    setStoredToken(googleToken);
    setToken(googleToken);

    try {
      const currentUser = await getCurrentUserApi(googleToken);
      setStoredUser(currentUser);
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setStoredToken(null);
      setStoredUser(null);
      setToken(null);
      setUser(null);
      throw error;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        completeGoogleLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }
  return ctx;
}