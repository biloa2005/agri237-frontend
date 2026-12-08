import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, KeyRound, Mail, Sprout } from "lucide-react";
import { requestPasswordReset, resetPassword } from "../../api/auth.api.js";
import { getErrorMessage } from "../../components/app/ui.js";

const passwordRules = [
  { label: "8 caractères minimum", test: (value: string) => value.length >= 8 },
  { label: "Une majuscule", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Une minuscule", test: (value: string) => /[a-z]/.test(value) },
  { label: "Un chiffre", test: (value: string) => /\d/.test(value) },
  { label: "Un caractère spécial", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

export function PasswordResetPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [requestSent, setRequestSent] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (token) {
      if (!passwordRules.every((rule) => rule.test(motDePasse))) {
        setError("Le mot de passe ne respecte pas les exigences de sécurité.");
        return;
      }
      if (motDePasse !== confirmation) {
        setError("Les deux mots de passe ne correspondent pas.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (token) {
        await resetPassword(token, motDePasse);
        setPasswordChanged(true);
      } else {
        await requestPasswordReset(email.trim());
        setRequestSent(true);
      }
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  const inputClassName =
    "h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10";

  return (
    <main className="min-h-dvh bg-white lg:grid lg:grid-cols-[46%_54%]">
      <section className="relative hidden min-h-dvh overflow-hidden bg-emerald-950 lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/terre-farm.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-emerald-950/30 to-emerald-950/95" />
        <div className="relative z-10 flex items-center gap-3 px-12 pt-12">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 bg-white/10">
            <Sprout className="h-7 w-7 text-white" />
          </span>
          <span className="text-3xl font-bold text-white">terrea</span>
        </div>
        <div className="relative z-10 px-12 pb-12">
          <span className="mb-6 inline-block text-xs font-bold uppercase tracking-widest text-emerald-200">
            Accès sécurisé
          </span>
          <h1 className="max-w-xl text-4xl leading-tight font-bold text-white xl:text-5xl">
            Retrouvez l’accès à votre compte.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/80">
            Nous vous aidons à choisir un nouveau mot de passe en toute sécurité.
          </p>
        </div>
      </section>

      <section className="flex min-h-dvh flex-col px-6 py-6 sm:px-12 lg:px-16 xl:px-20">
        <header className="flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-2 text-xl font-bold text-emerald-950 lg:hidden">
            <Sprout className="h-7 w-7 text-emerald-800" /> terrea
          </Link>
          <Link
            to="/login"
            className="ml-auto inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
          >
            <ArrowLeft className="h-4 w-4" /> Retour à la connexion
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-12">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
            {token ? <KeyRound className="h-6 w-6 text-emerald-800" /> : <Mail className="h-6 w-6 text-emerald-800" />}
          </div>

          {token && passwordChanged ? (
            <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <Check className="mb-4 h-6 w-6 text-emerald-800" />
              <h1 className="text-2xl font-bold text-emerald-950">Mot de passe modifié</h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Votre nouveau mot de passe est actif. Vous pouvez vous connecter.
              </p>
              <Link to="/login" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900">
                Aller à la connexion
              </Link>
            </div>
          ) : requestSent ? (
            <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <Check className="mb-4 h-6 w-6 text-emerald-800" />
              <h1 className="text-2xl font-bold text-emerald-950">Vérifiez votre boîte e-mail</h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Si un compte correspond à cette adresse, un lien de réinitialisation vient de vous être envoyé.
              </p>
              <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600">
                <ArrowLeft className="h-4 w-4" /> Retour à la connexion
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight text-emerald-950">
                {token ? "Choisir un nouveau mot de passe" : "Mot de passe oublié ?"}
              </h1>
              <p className="mt-3 mb-7 text-sm leading-relaxed text-slate-500">
                {token
                  ? "Créez un nouveau mot de passe pour retrouver l’accès à votre compte."
                  : "Saisissez l’adresse e-mail associée à votre compte. Nous vous enverrons un lien de réinitialisation."}
              </p>

              {error && (
                <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
                {token ? (
                  <>
                    <label className="block text-sm font-medium text-slate-800" htmlFor="reset-password">
                      Nouveau mot de passe
                      <input
                        id="reset-password"
                        className={`${inputClassName} mt-2`}
                        type="password"
                        autoComplete="new-password"
                        required
                        value={motDePasse}
                        onChange={(event) => setMotDePasse(event.target.value)}
                      />
                    </label>
                    <ul className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                      {passwordRules.map((rule) => (
                        <li key={rule.label} className={rule.test(motDePasse) ? "text-emerald-800" : ""}>
                          {rule.test(motDePasse) ? "✓ " : "· "}{rule.label}
                        </li>
                      ))}
                    </ul>
                    <label className="block text-sm font-medium text-slate-800" htmlFor="reset-confirmation">
                      Confirmer le mot de passe
                      <input
                        id="reset-confirmation"
                        className={`${inputClassName} mt-2`}
                        type="password"
                        autoComplete="new-password"
                        required
                        value={confirmation}
                        onChange={(event) => setConfirmation(event.target.value)}
                      />
                    </label>
                  </>
                ) : (
                  <label className="block text-sm font-medium text-slate-800" htmlFor="reset-email">
                    Adresse e-mail
                    <input
                      id="reset-email"
                      className={`${inputClassName} mt-2`}
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="ex. fatou@ferme.sn"
                    />
                  </label>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? "Veuillez patienter…"
                    : token
                      ? "Réinitialiser le mot de passe"
                      : "Envoyer le lien"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}