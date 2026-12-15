import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, FolderTree, LogOut, Megaphone, Pencil, Plus, Shield, Trash2, Users, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { agricultureApi, asList, asRecord, numeric, text, type ApiRecord } from "../../api/agri.api.js";
import { ErrorState, LoadingState, PageHeading, getErrorMessage } from "../../components/app/ui.js";
import { useAuth } from "../../context/AuthContext.js";
import { AdminAnnouncementsPanel } from "./AdminAnnouncementsPanel.js";
import { AdminUsersPanel } from "./AdminUsersPanel.js";

function categoryId(category: ApiRecord): string {
  return text(category.id, text(category._id));
}

function overviewMetric(overview: ApiRecord, keys: string[]) {
  const sources = [overview, asRecord(overview.stats), asRecord(overview.data), asRecord(overview.overview)];
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === "number" || typeof value === "string") return numeric(value);
      const metric = asRecord(value);
      const total = metric.total ?? metric.count;
      if (total !== undefined && total !== null) return numeric(total);
    }
  }
  return null;
}

export function DashboardAdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState<"overview" | "users" | "announcements" | "categories">("overview");
  const [overview, setOverview] = useState<ApiRecord>({});
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [categories, setCategories] = useState<ApiRecord[]>([]);
  const [announcementCount, setAnnouncementCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError("");
    try {
      setOverview(asRecord(await agricultureApi.getDashboardOverview()));
    } catch (loadError) {
      setOverviewError(getErrorMessage(loadError));
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setError("");
    const [categoryResult, announcementResult] = await Promise.allSettled([
      agricultureApi.listCategories(),
      agricultureApi.listAnnouncements({ page: 1, limit: 1 }),
    ]);
    if (categoryResult.status === "fulfilled") {
      setCategories(asList(categoryResult.value, ["categories", "items", "results"]));
    } else {
      setError(getErrorMessage(categoryResult.reason));
    }
    if (announcementResult.status === "fulfilled") {
      const pagination = asRecord(asRecord(announcementResult.value).pagination);
      const total = pagination.total ?? pagination.totalItems ?? pagination.totalCount;
      setAnnouncementCount(total === undefined || total === null ? null : numeric(total));
    } else {
      setAnnouncementCount(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void loadCategories(); }, [loadCategories]);
  useEffect(() => { void loadOverview(); }, [loadOverview]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(category: ApiRecord) {
    setEditing(category);
    setModalOpen(true);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      nom: String(formData.get("nom") || "").trim(),
      description: String(formData.get("description") || "").trim(),
    };
    setSaving(true);
    setError("");
    try {
      const id = editing ? categoryId(editing) : "";
      if (editing && !id) throw new Error("Cette catégorie ne possède pas d’identifiant valide.");
      if (editing) await agricultureApi.updateCategory(id, input);
      else await agricultureApi.createCategory(input);
      setModalOpen(false);
      setEditing(null);
      await loadCategories();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(category: ApiRecord) {
    const id = categoryId(category);
    if (!id || !window.confirm(`Supprimer la catégorie « ${text(category.nom, "Sans nom")} » ?`)) return;
    setDeletingId(id);
    setError("");
    try {
      await agricultureApi.deleteCategory(id);
      await loadCategories();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setDeletingId("");
    }
  }

  const editingId = editing ? categoryId(editing) : "";

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="admin-brand">
          <span className="admin-brand-mark"><Shield size={20} /></span>
          <div><strong>Administration</strong><small>Gestion de la plateforme</small></div>
        </div>
        <div className="admin-top-actions">
          <span className="admin-user">{user?.prenom} {user?.nom}</span>
          <button className="button button-outline" onClick={() => navigate("/app")}><ArrowLeft size={16} /> Retour au marché</button>
          <button className="button button-outline" onClick={logout}><LogOut size={16} /> Déconnexion</button>
        </div>
      </header>
      <main className="admin-content">
        <PageHeading
          title={activeView === "overview" ? "Vue d’ensemble" : activeView === "users" ? "Gestion des utilisateurs" : activeView === "announcements" ? "Gestion des annonces" : "Catégories du marché"}
          subtitle={activeView === "overview" ? "Suivez l’activité générale de la plateforme." : activeView === "users" ? "Consultez les comptes et gérez leurs accès." : activeView === "announcements" ? "Recherchez et filtrez les annonces publiées." : "Créez et gérez les catégories disponibles pour les annonces des producteurs."}
          action={activeView === "categories" ? <button className="button button-primary" onClick={openCreate}><Plus size={17} /> Nouvelle catégorie</button> : undefined}
        />
        <nav className="admin-tabs" aria-label="Sections d’administration" role="tablist">
          <button role="tab" aria-selected={activeView === "overview"} className={activeView === "overview" ? "active" : ""} onClick={() => setActiveView("overview")}>Vue d’ensemble</button>
          <button role="tab" aria-selected={activeView === "users"} className={activeView === "users" ? "active" : ""} onClick={() => setActiveView("users")}><Users size={16} /> Utilisateurs</button>
          <button role="tab" aria-selected={activeView === "announcements"} className={activeView === "announcements" ? "active" : ""} onClick={() => setActiveView("announcements")}><Megaphone size={16} /> Annonces</button>
          <button role="tab" aria-selected={activeView === "categories"} className={activeView === "categories" ? "active" : ""} onClick={() => setActiveView("categories")}><FolderTree size={16} /> Catégories</button>
        </nav>
        {activeView === "overview" && <>
          {overviewError && <ErrorState message={overviewError} onRetry={() => void loadOverview()} />}
          <section className="admin-stats-grid admin-stats-grid-overview" aria-label="Indicateurs de la plateforme">
            <article className="admin-stat-card"><span><Users size={18} /> Utilisateurs</span><strong>{overviewLoading ? "—" : overviewMetric(overview, ["totalUsers", "total_users", "totalUtilisateurs", "usersCount", "users_count", "utilisateursCount", "utilisateursTotal", "users", "utilisateurs"]) ?? "—"}</strong><small>Comptes enregistrés</small></article>
            <article className="admin-stat-card"><span><Megaphone size={18} /> Annonces</span><strong>{overviewLoading ? "—" : overviewMetric(overview, ["totalAnnonces", "totalAnnouncements", "total_annonces", "totalAds", "announcementsCount", "annoncesCount", "annoncesTotal", "annonces", "announcements"]) ?? announcementCount ?? "—"}</strong><small>Publications du marché</small></article>
            <article className="admin-stat-card"><span><Shield size={18} /> Administrateurs</span><strong>{overviewLoading ? "—" : overviewMetric(overview, ["totalAdmins", "total_admins", "adminsCount", "administrateursCount", "administrateurs"]) ?? "—"}</strong><small>Comptes d’administration</small></article>
            <article className="admin-stat-card"><span><FolderTree size={18} /> Catégories</span><strong>{loading ? "—" : categories.length}</strong><small>Catégories du marché</small></article>
          </section>
        </>}
        {activeView === "users" && <AdminUsersPanel currentUserId={user?.id ?? ""} />}
        {activeView === "announcements" && <AdminAnnouncementsPanel />}
        {activeView === "categories" && <>
          {error && <ErrorState message={error} onRetry={() => void loadCategories()} />}
          {loading ? <LoadingState label="Chargement des catégories…" /> : categories.length === 0 && !error ? (
            <section className="panel admin-empty">
              <FolderTree size={30} />
              <h2>Aucune catégorie pour le moment.</h2>
              <p>Créez une catégorie pour permettre aux producteurs de classer leurs annonces.</p>
              <button className="button button-primary" onClick={openCreate}><Plus size={16} /> Créer une catégorie</button>
            </section>
          ) : (
            <section className="panel admin-category-panel">
              <div className="admin-category-panel-heading"><div><h2>Catégories existantes</h2><p>{categories.length} catégorie{categories.length === 1 ? "" : "s"}</p></div><FolderTree size={20} /></div>
              <div className="admin-category-list">
                {categories.map((category, index) => {
                  const id = categoryId(category);
                  return (
                    <article className="admin-category-item" key={id || index}>
                      <span className="category-symbol"><FolderTree size={18} /></span>
                      <div className="admin-category-copy">
                        <h3>{text(category.nom, "Catégorie sans nom")}</h3>
                        <p>{text(category.description, "Aucune description.")}</p>
                        {id && <small>{id}</small>}
                      </div>
                      <div className="admin-category-actions">
                        <button className="icon-button" aria-label={`Modifier ${text(category.nom, "la catégorie")}`} onClick={() => openEdit(category)}><Pencil size={16} /></button>
                        <button className="icon-button danger-action" aria-label={`Supprimer ${text(category.nom, "la catégorie")}`} disabled={deletingId === id} onClick={() => void removeCategory(category)}><Trash2 size={16} /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>}
      </main>
      {modalOpen && createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setModalOpen(false); setEditing(null); } }}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
          <div className="modal-heading">
            <div><span className="eyebrow">ADMINISTRATION</span><h2 id="category-modal-title">{editing ? "Modifier la catégorie" : "Créer une catégorie"}</h2></div>
            <button className="icon-button" onClick={() => { setModalOpen(false); setEditing(null); }} aria-label="Fermer"><X size={19} /></button>
          </div>
          <form className="stack-form" onSubmit={(event) => void saveCategory(event)}>
            <label className="form-field">Nom *
              <input name="nom" required defaultValue={text(editing?.nom)} placeholder="Ex. Céréales" />
            </label>
            <label className="form-field">Description *
              <textarea name="description" rows={4} required defaultValue={text(editing?.description)} placeholder="Décrivez les produits concernés…" />
            </label>
            <button className="button button-primary button-full" type="submit" disabled={saving}>{saving ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Créer la catégorie"}</button>
          </form>
          {editingId && <p className="admin-edit-note">Les annonces existantes conservent leur catégorie. La suppression est refusée par le serveur si des produits y sont liés.</p>}
        </section>
      </div>, document.body)}
    </div>
  );
}
