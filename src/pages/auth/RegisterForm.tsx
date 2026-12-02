import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sprout,
  User,
} from "lucide-react";
import { useAuth, getRedirectPathByRole } from "../../context/AuthContext.js";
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
  const [estAgriculteur, setEstAgriculteur] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const createdUser = await register({
        nom: nom.trim(),
        prenom: prenom.trim() || undefined,
        email: email.trim(),
        telephone: telephone.trim() || undefined,
        adresse: adresse.trim() || undefined,
        motDePasse,
        estAgriculteur,
      });
      navigate(getRedirectPathByRole(createdUser.role), { replace: true });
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          {errorMsg}
        </div>
      )}

      {/* Choix du profil : Agriculteur ou Acheteur */}
      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Profil principal
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setEstAgriculteur(true)}
            className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
              estAgriculteur
                ? "border-emerald-700 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Sprout className="h-4 w-4 text-emerald-700" />
            Agriculteur
          </button>

          <button
            type="button"
            onClick={() => setEstAgriculteur(false)}
            className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
              !estAgriculteur
                ? "border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-500/20"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-sky-600" />
            Acheteur
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-nom"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Nom *
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
            <input
              id="reg-nom"
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Biloa"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>
          {fieldErrors.nom?.[0] && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.nom[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-prenom"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Prénom
          </label>
          <input
            id="reg-prenom"
            type="text"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            placeholder="Philemon"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-email"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Adresse e-mail *
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
        </div>
        {fieldErrors.email?.[0] && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-phone"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Téléphone
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
            <input
              id="reg-phone"
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="+237 6XX XX XX XX"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-adresse"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Ville / Zone
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
            <input
              id="reg-adresse"
              type="text"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              placeholder="Douala / Obala"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-password"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Mot de passe *
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="Minimum 8 caractères"
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pr-11 pl-10 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Masquer" : "Afficher"}
            className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {fieldErrors.motDePasse?.[0] && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.motDePasse[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Création du compte..." : "S'inscrire"}
      </button>

      <p className="pt-2 text-center text-sm text-slate-600">
        Déjà inscrit ?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="cursor-pointer font-semibold text-emerald-700 underline-offset-4 hover:underline"
        >
          Se connecter
        </button>
      </p>
    </form>
  );
}