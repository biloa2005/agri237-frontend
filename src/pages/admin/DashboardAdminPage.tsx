// src/pages/admin/DashboardAdminPage.tsx
import { LogOut, Shield } from "lucide-react";
import { useAuth } from "../../context/AuthContext.js";

export function DashboardAdminPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-amber-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Administration</p>
              <p className="text-xs text-amber-700">Espace réservé aux administrateurs</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Tableau de bord Admin — {user?.nom}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Gestion des utilisateurs, modération des annonces et traitement des signalements.
        </p>
      </main>
    </div>
  );
}