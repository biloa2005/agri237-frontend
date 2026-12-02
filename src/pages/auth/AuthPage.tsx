import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Leaf, ShieldCheck, TrendingUp } from "lucide-react";
import { LoginForm } from "./LoginForm.js";
import { RegisterForm } from "./RegisterForm.js";
import { useAuth, getRedirectPathByRole } from "../../context/AuthContext.js";

export function AuthPage() {
  const { user, isLoading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  if (!isLoading && user) {
    return <Navigate to={getRedirectPathByRole(user.role)} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-slate-800">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 lg:grid-cols-12">
        {/* Colonne éditoriale (thème clair + vert) */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
            <Leaf className="h-3.5 w-3.5 text-emerald-700" />
            Marketplace & Suivi Agricole
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Vendez vos récoltes et pilotez votre exploitation en toute clarté.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600">
            Accédez à vos annonces, suivez vos dépenses et recettes en FCFA,
            échangez en messagerie instantanée et demandez conseil à votre assistant
            IA agricole.
          </p>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-2xs">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <TrendingUp className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">
                Budget & Recettes
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Visualisez votre solde net et vos marges de culture.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-2xs">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">
                Accès adapté au rôle
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Espace dédié pour les utilisateurs et tableau de contrôle admin.
              </p>
            </div>
          </div>
        </div>

        {/* Carte formulaire Connexion / Inscription */}
        <div className="lg:col-span-6">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`min-h-[38px] cursor-pointer rounded-lg text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`min-h-[38px] cursor-pointer rounded-lg text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Inscription
              </button>
            </div>

            {mode === "login" ? (
              <LoginForm onSwitchToRegister={() => setMode("register")} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setMode("login")} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}