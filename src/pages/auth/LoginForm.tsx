import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Sprout,
  Check,
  ShieldCheck,
} from "lucide-react";

import {
  useAuth,
  getRedirectPathByRole,
} from "../../context/AuthContext.js";

import { getApiUrl, type ApiError } from "../../api/client.js";

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Logique de connexion conservée
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[]>
  >({});
  const oauthError = searchParams.get("error");
  const displayedError =
    errorMsg ??
    (oauthError
      ? oauthError === "access_denied"
        ? "La connexion Google a été annulée."
        : "La connexion Google a échoué. Veuillez réessayer."
      : null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const loggedUser = await login({
        email: email.trim(),
        motDePasse,
      });

      navigate(getRedirectPathByRole(loggedUser.role), {
        replace: true,
      });
    } catch (err) {
      const apiErr = err as ApiError;

      setErrorMsg(apiErr.message || "Connexion impossible.");

      if (apiErr.fieldErrors) {
        setFieldErrors(apiErr.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-white lg:grid lg:grid-cols-[46%_54%]">

      {/* ========================================
          PARTIE GAUCHE : IDENTITÉ VISUELLE
      ======================================== */}

      <section className="relative hidden min-h-screen overflow-hidden bg-emerald-950 lg:flex lg:flex-col lg:justify-between">

        {/* Image de fond */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/terre-farm.png')",
          }}
        />

        {/* Overlay sombre */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-emerald-950/30 to-emerald-950/95" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3 px-12 pt-12">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm">
            <Sprout className="h-7 w-7 text-white" />
          </div>

          <span className="text-3xl font-bold tracking-tight text-white">
            terrea
          </span>
        </div>

        {/* Présentation */}
        <div className="relative z-10 px-12 pb-12">

          <span className="mb-6 inline-block text-xs font-bold uppercase tracking-widest text-emerald-200">
            De la terre aux opportunités
          </span>

          <h1 className="max-w-xl text-4xl leading-tight font-bold tracking-tight text-white xl:text-5xl">
            Cultivez plus.
            <br />
            Vendez mieux.
            <br />
            Grandissez ensemble.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-white/80">
            Le marché et les outils qui font avancer
            votre exploitation, chaque jour.
          </p>

          <div className="mt-6 flex items-center gap-3 text-sm font-medium text-white/90">
            <Check className="h-5 w-5 text-emerald-300" />
            Des producteurs locaux. Des liens durables.
          </div>

        </div>
      </section>


      {/* ========================================
          PARTIE DROITE : FORMULAIRE
      ======================================== */}

      <section className="relative flex min-h-screen flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-20">

        {/* Header */}
        <header className="flex items-center justify-between">

          {/* Logo mobile */}
          <div className="flex items-center gap-2 lg:hidden">
            <Sprout className="h-7 w-7 text-emerald-800" />

            <span className="text-2xl font-bold text-emerald-950">
              terrea
            </span>
          </div>

          {/* Inscription */}
          <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline">
              Pas encore de compte ?
            </span>

            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-semibold text-emerald-800 transition hover:text-emerald-600"
            >
              S'inscrire
            </button>
          </div>

        </header>


        {/* Formulaire centré */}
        <div className="mx-auto w-full max-w-[520px] py-12">

          {/* Titre */}
          <div className="mb-9">

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
              <Sprout className="h-6 w-6 text-emerald-800" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">
              Ravi de vous retrouver.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
              Connectez-vous pour faire grandir vos projets.
            </p>

          </div>


          {/* Erreur globale */}
          {displayedError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {displayedError}
            </div>
          )}


          {/* Formulaire */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
            noValidate
          >

            {/* Email */}
            <div>

              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Adresse e-mail
              </label>

              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ex. fatou@ferme.sn"
                className="h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              />

              {fieldErrors.email?.[0] && (
                <p className="mt-2 text-xs text-red-600">
                  {fieldErrors.email[0]}
                </p>
              )}

            </div>


            {/* Mot de passe */}
            <div>

              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Mot de passe
              </label>

              <div className="relative">

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-emerald-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>

              </div>

              {fieldErrors.motDePasse?.[0] && (
                <p className="mt-2 text-xs text-red-600">
                  {fieldErrors.motDePasse[0]}
                </p>
              )}

            </div>


            {/* Options */}
            <div className="flex items-center justify-between">

              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-emerald-800"
                />

                Se souvenir de moi
              </label>

              <button
                type="button"
                className="text-sm font-semibold text-emerald-800 transition hover:text-emerald-600"
              >
                Mot de passe oublié ?
              </button>

            </div>


            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={submitting}
              className="group flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-emerald-900 hover:shadow-lg hover:shadow-emerald-900/15 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {submitting ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Connexion en cours...
                </>
              ) : (
                <>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  Se connecter
                </>
              )}

            </button>

          </form>

          <div className="my-6 flex items-center gap-4 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>ou continuer avec</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <a
            href={getApiUrl("/api/auth/google")}
            className="flex h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <span
              aria-hidden="true"
              className="text-lg font-bold text-blue-600"
            >
              G
            </span>
            Continuer avec Google
          </a>

          {/* Sécurité */}
          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-500">

            <ShieldCheck className="h-4 w-4 text-emerald-700" />

            Vos données sont protégées et restent les vôtres.

          </div>

        </div>


        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 pb-2 text-xs text-slate-400 sm:justify-start">

          <span>© 2026 Terrea</span>

          <span className="hidden sm:inline">·</span>

          <button className="transition hover:text-emerald-800">
            Confidentialité
          </button>

          <span className="hidden sm:inline">·</span>

          <button className="transition hover:text-emerald-800">
            Besoin d'aide ?
          </button>

        </footer>

      </section>

    </main>
  );
}