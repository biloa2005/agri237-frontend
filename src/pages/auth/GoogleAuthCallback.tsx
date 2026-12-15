import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AUTH_RETURN_STORAGE_KEY,
  getRedirectPathByRole,
  getSafeReturnPath,
  useAuth,
} from "../../context/AuthContext.js";

export function GoogleAuthCallback() {
  const { completeGoogleLogin } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [error, setError] = useState(false);
  const authRequest = useRef<ReturnType<typeof completeGoogleLogin> | null>(
    null
  );

  useEffect(() => {
    if (!token?.trim()) {
      navigate("/login?error=google_auth_failed", { replace: true });
      return;
    }

    let active = true;
    authRequest.current ??= completeGoogleLogin(token);
    authRequest.current
      .then((user) => {
        if (active) {
          const returnPath = getSafeReturnPath(sessionStorage.getItem(AUTH_RETURN_STORAGE_KEY));
          sessionStorage.removeItem(AUTH_RETURN_STORAGE_KEY);
          navigate(returnPath ?? getRedirectPathByRole(user.role), { replace: true });
        }
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [completeGoogleLogin, navigate, token]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="text-center">
          <p role="alert" className="text-sm text-red-700">
            La connexion Google a échoué. Veuillez réessayer.
          </p>
          <a
            href="/login?error=google_auth_failed"
            className="mt-4 inline-block text-sm font-semibold text-emerald-800 hover:text-emerald-600"
          >
            Retour à la connexion
          </a>
        </div>
      </main>
    );
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-white px-6"
      role="status"
    >
      <div className="flex items-center gap-3 text-sm text-slate-600">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-800" />
        Connexion avec Google en cours...
      </div>
    </main>
  );
}
