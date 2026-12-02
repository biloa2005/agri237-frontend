import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sprout,
  User,
  Check,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  useAuth,
  getRedirectPathByRole,
} from "../../context/AuthContext.js";

import type { ApiError } from "../../api/client.js";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");

  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [estAgriculteur, setEstAgriculteur] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Vérification des exigences du mot de passe
  const passwordRules = [
    {
      label: "Au moins 8 caractères",
      valid: motDePasse.length >= 8,
    },
    {
      label: "Une lettre majuscule",
      valid: /[A-Z]/.test(motDePasse),
    },
    {
      label: "Une lettre minuscule",
      valid: /[a-z]/.test(motDePasse),
    },
    {
      label: "Au moins un chiffre",
      valid: /\d/.test(motDePasse),
    },
    {
      label: "Un caractère spécial (!@#$...)",
      valid: /[^A-Za-z0-9]/.test(motDePasse),
    },
  ];

  const isPasswordValid = passwordRules.every((rule) => rule.valid);

  const passwordsMatch =
    confirmation.length > 0 && motDePasse === confirmation;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setErrorMsg(null);
    setConfirmationError(null);
    setFieldErrors({});

    // Validation du mot de passe avant le backend
    if (!isPasswordValid) {
      setErrorMsg(
        "Votre mot de passe ne respecte pas toutes les exigences de sécurité."
      );
      return;
    }

    // Vérification de la confirmation
    if (motDePasse !== confirmation) {
      setConfirmationError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);

    try {
      // Payload backend conservé intégralement
      const createdUser = await register({
        nom: nom.trim(),
        prenom: prenom.trim() || undefined,
        email: email.trim(),
        telephone: telephone.trim() || undefined,
        adresse: adresse.trim() || undefined,
        motDePasse,
        estAgriculteur,
      });

      navigate(getRedirectPathByRole(createdUser.role), {
        replace: true,
      });

    } catch (err) {
      const apiErr = err as ApiError;

      setErrorMsg(apiErr.message || "Impossible de créer le compte.");

      if (apiErr.fieldErrors) {
        setFieldErrors(apiErr.fieldErrors);
      }

    } finally {
      setSubmitting(false);
    }
  }

  // Classes communes des champs
  const inputClass =
    "h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10";

  const iconClass =
    "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/60";

  return (
    <main className="min-h-screen w-full bg-white lg:grid lg:grid-cols-[42%_58%]">

      {/* =====================================
          PARTIE GAUCHE : IDENTITÉ TERREA
      ===================================== */}

      <section className="relative hidden min-h-screen overflow-hidden bg-emerald-950 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between">

        {/* Image agricole */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/terre-farm.png')",
          }}
        />

        {/* Filtre */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-emerald-950/40 to-emerald-950/95" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3 px-10 pt-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm">
            <Sprout className="h-7 w-7 text-white" />
          </div>

          <span className="text-3xl font-bold tracking-tight text-white">
            terrea
          </span>
        </div>

        {/* Texte de présentation */}
        <div className="relative z-10 px-10 pb-12">

          <span className="mb-5 inline-block text-xs font-bold uppercase tracking-widest text-emerald-200">
            Rejoignez notre communauté
          </span>

          <h1 className="max-w-lg text-4xl leading-tight font-bold tracking-tight text-white xl:text-5xl">
            Ensemble,
            <br />
            cultivons
            <br />
            l'avenir.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-white/80">
            Créez votre compte et découvrez un espace
            où producteurs et acheteurs se rencontrent
            pour faire grandir leurs opportunités.
          </p>

          <div className="mt-8 space-y-4">

            <div className="flex items-center gap-3 text-sm text-white/90">
              <Check className="h-5 w-5 text-emerald-300" />
              Une communauté agricole dynamique.
            </div>

            <div className="flex items-center gap-3 text-sm text-white/90">
              <Check className="h-5 w-5 text-emerald-300" />
              Des opportunités commerciales.
            </div>

            <div className="flex items-center gap-3 text-sm text-white/90">
              <Check className="h-5 w-5 text-emerald-300" />
              Un espace adapté à vos besoins.
            </div>

          </div>

        </div>
      </section>


      {/* =====================================
          PARTIE DROITE : INSCRIPTION
      ===================================== */}

      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-20">

        {/* Header */}
        <header className="flex items-center justify-between">

          <div className="flex items-center gap-2 lg:hidden">
            <Sprout className="h-7 w-7 text-emerald-800" />

            <span className="text-2xl font-bold text-emerald-950">
              terrea
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline">
              Déjà inscrit ?
            </span>

            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-emerald-800 transition hover:text-emerald-600"
            >
              Se connecter
            </button>
          </div>

        </header>


        {/* Contenu */}
        <div className="mx-auto w-full max-w-[560px] py-10">

          {/* Titre */}
          <div className="mb-8">

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
              <User className="h-6 w-6 text-emerald-800" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">
              Créez votre compte.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
              Rejoignez Terrea et développez vos activités.
            </p>

          </div>


          {/* Erreur globale */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMsg}
            </div>
          )}


          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* PROFIL */}
            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Choisissez votre profil
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => setEstAgriculteur(true)}
                  className={`flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all ${
                    estAgriculteur
                      ? "border-emerald-700 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/15"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <Sprout className="h-5 w-5" />
                  Agriculteur
                </button>

                <button
                  type="button"
                  onClick={() => setEstAgriculteur(false)}
                  className={`flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all ${
                    !estAgriculteur
                      ? "border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-500/15"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <ShoppingBag className="h-5 w-5" />
                  Acheteur
                </button>

              </div>
            </div>


            {/* NOM ET PRENOM */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="reg-nom"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  Nom *
                </label>

                <input
                  id="reg-nom"
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Votre nom"
                  className={inputClass}
                />

                {fieldErrors.nom?.[0] && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.nom[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-prenom"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  Prénom
                </label>

                <input
                  id="reg-prenom"
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Votre prénom"
                  className={inputClass}
                />
              </div>

            </div>


            {/* EMAIL */}
            <div>
              <label
                htmlFor="reg-email"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Adresse e-mail *
              </label>

              <div className="relative">
                <Mail className={iconClass} />

                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex. nom@exemple.com"
                  className={`${inputClass} pl-10`}
                />
              </div>

              {fieldErrors.email?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.email[0]}
                </p>
              )}
            </div>


            {/* TELEPHONE ET ADRESSE */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="reg-phone"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  Téléphone
                </label>

                <div className="relative">
                  <Phone className={iconClass} />

                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="+237 6XX XX XX XX"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-adresse"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  Ville / Zone
                </label>

                <div className="relative">
                  <MapPin className={iconClass} />

                  <input
                    id="reg-adresse"
                    type="text"
                    autoComplete="address-level2"
                    value={adresse}
                    onChange={(e) => setAdresse(e.target.value)}
                    placeholder="Douala / Obala"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

            </div>


            {/* MOT DE PASSE */}
            <div>

              <label
                htmlFor="reg-password"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Mot de passe *
              </label>

              <div className="relative">

                <Lock className={iconClass} />

                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  placeholder="Créez un mot de passe sécurisé"
                  className={`${inputClass} pl-10 pr-12`}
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


              {/* EXIGENCES DU MOT DE PASSE */}
              <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4">

                <p className="mb-3 text-xs font-semibold text-slate-700">
                  Votre mot de passe doit contenir :
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                  {passwordRules.map((rule, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-2 text-xs transition-colors ${
                        rule.valid
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }`}
                    >
                      {rule.valid ? (
                        <Check className="h-4 w-4 shrink-0" />
                      ) : (
                        <X className="h-4 w-4 shrink-0" />
                      )}

                      {rule.label}
                    </div>
                  ))}

                </div>

                {/* Barre de progression */}
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{
                      width: `${
                        (passwordRules.filter((rule) => rule.valid).length /
                          passwordRules.length) *
                        100
                      }%`,
                    }}
                  />
                </div>

              </div>

              {fieldErrors.motDePasse?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.motDePasse[0]}
                </p>
              )}

            </div>


            {/* CONFIRMATION MOT DE PASSE */}
            <div>

              <label
                htmlFor="reg-confirm-password"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Confirmer le mot de passe *
              </label>

              <div className="relative">

                <Lock className={iconClass} />

                <input
                  id="reg-confirm-password"
                  type={showConfirmation ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(e) => {
                    setConfirmation(e.target.value);
                    setConfirmationError(null);
                  }}
                  placeholder="Saisissez à nouveau votre mot de passe"
                  className={`${inputClass} pl-10 pr-12 ${
                    confirmation.length > 0
                      ? passwordsMatch
                        ? "border-emerald-500 focus:border-emerald-600"
                        : "border-red-300 focus:border-red-500"
                      : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmation((prev) => !prev)}
                  aria-label={
                    showConfirmation
                      ? "Masquer la confirmation"
                      : "Afficher la confirmation"
                  }
                  className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-emerald-800"
                >
                  {showConfirmation ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>

              </div>

              {confirmation.length > 0 && (
                <p
                  className={`mt-2 flex items-center gap-2 text-xs ${
                    passwordsMatch
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <Check className="h-4 w-4" />
                      Les mots de passe correspondent.
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4" />
                      Les mots de passe ne correspondent pas.
                    </>
                  )}
                </p>
              )}

              {confirmationError && (
                <p className="mt-2 text-xs text-red-600">
                  {confirmationError}
                </p>
              )}

            </div>


            {/* BOUTON INSCRIPTION */}
            <button
              type="submit"
              disabled={submitting}
              className="group flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-emerald-900 hover:shadow-lg hover:shadow-emerald-900/15 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {submitting ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Création du compte...
                </>
              ) : (
                <>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  Créer mon compte
                </>
              )}

            </button>


            {/* SECURITE */}
            <div className="flex items-center justify-center gap-2 pb-2 text-xs text-slate-500">

              <ShieldCheck className="h-4 w-4 text-emerald-700" />

              Vos informations sont protégées et sécurisées.

            </div>

          </form>

        </div>


        {/* FOOTER */}
        <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-3 border-t border-slate-100 py-5 text-xs text-slate-400 sm:justify-start">

          <span>© 2026 Terrea</span>

          <span className="hidden sm:inline">·</span>

          <span>Confidentialité</span>

          <span className="hidden sm:inline">·</span>

          <span>Besoin d'aide ?</span>

        </footer>

      </section>

    </main>
  );
}