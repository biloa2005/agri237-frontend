import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Eye, Plus, Shield, UserRound, X } from "lucide-react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { agricultureApi, asList, asRecord, numeric, text, type ApiRecord } from "../../api/agri.api.js";
import { ErrorState, formatCFA, LoadingState, getErrorMessage } from "../../components/app/ui.js";

const pageSize = 10;

function recordId(record: ApiRecord) {
  return text(record.id, text(record._id));
}

function personName(record: ApiRecord) {
  return [text(record.prenom), text(record.nom, text(record.name))].filter(Boolean).join(" ") || "Utilisateur";
}

function listPagination(response: unknown) {
  const outer = asRecord(response);
  const data = asRecord(outer.data);
  const pagination = asRecord(outer.pagination ?? data.pagination);
  return {
    total: numeric(pagination.total ?? pagination.totalItems ?? pagination.totalCount),
    totalPages: Math.max(1, numeric(pagination.totalPages) || 1),
  };
}

interface AdminUsersPanelProps {
  currentUserId: string;
}

export function AdminUsersPanel({ currentUserId }: AdminUsersPanelProps) {
  const [users, setUsers] = useState<ApiRecord[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState("");
  const [selectedUser, setSelectedUser] = useState<ApiRecord | null>(null);
  const [userDetails, setUserDetails] = useState<ApiRecord>({});
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [createAdminOpen, setCreateAdminOpen] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const loadUsers = useCallback(async (nextPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const response = await agricultureApi.listDashboardUsers({
        page: nextPage,
        limit: pageSize,
        recherche: appliedSearch.trim() || undefined,
        role: roleFilter || undefined,
        estActif: statusFilter || undefined,
      });
      setUsers(asList(response, ["users", "utilisateurs", "items", "results"]));
      const pagination = listPagination(response);
      setTotal(pagination.total);
      setTotalPages(pagination.totalPages);
      setPage(nextPage);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, roleFilter, statusFilter]);

  useEffect(() => { void loadUsers(1); }, [roleFilter, statusFilter, loadUsers]);

  async function showDetails(user: ApiRecord) {
    const id = recordId(user);
    if (!id) return;
    setSelectedUser(user);
    setUserDetails({});
    setDetailsError("");
    setDetailsLoading(true);
    try {
      const response = await agricultureApi.getDashboardUser(id);
      setUserDetails(asRecord(asRecord(response).user ?? asRecord(response).utilisateur ?? response));
    } catch (detailError) {
      setDetailsError(getErrorMessage(detailError));
    } finally {
      setDetailsLoading(false);
    }
  }

  async function changeStatus(user: ApiRecord) {
    const id = recordId(user);
    if (!id || id === currentUserId) return;
    const nextStatus = user.estActif === false;
    setActingId(id);
    try {
      await agricultureApi.updateDashboardUserStatus(id, nextStatus);
      toast.success(nextStatus ? "Compte réactivé." : "Compte suspendu.");
      await loadUsers(page);
    } catch (actionError) {
      toast.error(getErrorMessage(actionError));
    } finally {
      setActingId("");
    }
  }

  async function changeRole(user: ApiRecord, role: "ADMIN" | "USER") {
    const id = recordId(user);
    if (!id || id === currentUserId || role === text(user.role)) return;
    setActingId(id);
    try {
      await agricultureApi.updateDashboardUserRole(id, role);
      toast.success("Rôle mis à jour.");
      await loadUsers(page);
    } catch (actionError) {
      toast.error(getErrorMessage(actionError));
    } finally {
      setActingId("");
    }
  }

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setCreatingAdmin(true);
    try {
      await agricultureApi.createDashboardAdmin({
        nom: String(values.get("nom") || "").trim(),
        prenom: String(values.get("prenom") || "").trim() || undefined,
        email: String(values.get("email") || "").trim(),
        telephone: String(values.get("telephone") || "").trim() || undefined,
        motDePasse: String(values.get("motDePasse") || ""),
      });
      setCreateAdminOpen(false);
      toast.success("Administrateur créé.");
      await loadUsers(1);
    } catch (createError) {
      toast.error(getErrorMessage(createError));
    } finally {
      setCreatingAdmin(false);
    }
  }

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(search);
  }

  const details = Object.keys(userDetails).length ? userDetails : selectedUser ?? {};
  const recentAnnouncements = asList(
    userDetails.annoncesRecentes ?? userDetails.annonces ?? userDetails.announcements,
    ["annonces", "items", "results"],
  );

  return (
    <section className="admin-workspace">
      <div className="admin-section-heading">
        <div><h2>Utilisateurs</h2><p>{total} compte{total === 1 ? "" : "s"} au total</p></div>
        <button className="button button-primary" onClick={() => setCreateAdminOpen(true)}><Plus size={17} /> Créer un administrateur</button>
      </div>
      <form className="admin-filter-form" onSubmit={applySearch}>
        <label className="search-field"><UserRound size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nom ou adresse e-mail" aria-label="Rechercher un utilisateur" /></label>
        <label className="admin-select-field"><span>Rôle</span><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="">Tous</option><option value="USER">Utilisateur</option><option value="ADMIN">Administrateur</option></select></label>
        <label className="admin-select-field"><span>Statut</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">Tous</option><option value="true">Actif</option><option value="false">Suspendu</option></select></label>
        <button className="button button-outline" type="submit">Rechercher</button>
      </form>
      {error && <ErrorState message={error} onRetry={() => void loadUsers(page)} />}
      {loading ? <LoadingState label="Chargement des utilisateurs…" /> : users.length === 0 ? (
        <div className="panel admin-list-empty"><UserRound size={25} /><p>Aucun utilisateur ne correspond à ces filtres.</p></div>
      ) : <>
        <div className="panel admin-data-panel">
          <div className="table-scroll"><table className="admin-data-table"><thead><tr><th>Utilisateur</th><th>Rôle</th><th>Statut</th><th>Inscription</th><th>Actions</th></tr></thead><tbody>
            {users.map((account) => {
              const id = recordId(account);
              const name = personName(account);
              const isSelf = id === currentUserId;
              const createdAt = text(account.createdAt, text(account.dateCreation));
              return <tr key={id || name}>
                <td><strong>{name}</strong><small>{text(account.email, "Adresse e-mail indisponible")}</small></td>
                <td><select className="admin-role-select" aria-label={`Rôle de ${name}`} value={text(account.role, "USER")} disabled={isSelf || actingId === id} onChange={(event) => void changeRole(account, event.target.value as "USER" | "ADMIN")}><option value="USER">Utilisateur</option><option value="ADMIN">Administrateur</option></select></td>
                <td><span className={`admin-status ${account.estActif === false ? "suspended" : account.estActif === true ? "active" : "unknown"}`}>{account.estActif === false ? "Suspendu" : account.estActif === true ? "Actif" : "Inconnu"}</span></td>
                <td>{createdAt ? new Date(createdAt).toLocaleDateString("fr-FR") : "—"}</td>
                <td><div className="admin-row-actions"><button className="icon-button" aria-label={`Voir ${name}`} title="Voir le détail" onClick={() => void showDetails(account)}><Eye size={16} /></button><button className="button button-outline button-small" disabled={isSelf || actingId === id || typeof account.estActif !== "boolean"} onClick={() => void changeStatus(account)}>{account.estActif === false ? "Réactiver" : "Suspendre"}</button></div></td>
              </tr>;
            })}
          </tbody></table></div>
        </div>
        <div className="admin-pagination"><span>Page {page} sur {totalPages}</span><div><button className="icon-button" aria-label="Page précédente" disabled={page <= 1 || loading} onClick={() => void loadUsers(page - 1)}><ChevronLeft size={18} /></button><button className="icon-button" aria-label="Page suivante" disabled={page >= totalPages || loading} onClick={() => void loadUsers(page + 1)}><ChevronRight size={18} /></button></div></div>
      </>}

      {selectedUser && createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedUser(null); }}>
        <section className="modal-card admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
          <div className="modal-heading"><div><span className="eyebrow">FICHE UTILISATEUR</span><h2 id="user-detail-title">{personName(details)}</h2></div><button className="icon-button" onClick={() => setSelectedUser(null)} aria-label="Fermer"><X size={19} /></button></div>
          {detailsLoading ? <LoadingState label="Chargement du compte…" /> : detailsError ? <ErrorState message={detailsError} onRetry={() => void showDetails(selectedUser)} /> : <>
            <dl className="admin-user-facts"><div><dt>E-mail</dt><dd>{text(details.email, "—")}</dd></div><div><dt>Téléphone</dt><dd>{text(details.telephone, "—")}</dd></div><div><dt>Rôle</dt><dd>{text(details.role, "—")}</dd></div><div><dt>Statut</dt><dd>{details.estActif === false ? "Suspendu" : details.estActif === true ? "Actif" : "—"}</dd></div></dl>
            <h3 className="admin-recent-heading">Annonces récentes</h3>
            {recentAnnouncements.length ? <ul className="admin-recent-list">{recentAnnouncements.map((announcement, index) => <li key={recordId(announcement) || index}><span>{text(announcement.nom, "Annonce sans titre")}</span><strong>{formatCFA(numeric(announcement.prix))}</strong></li>)}</ul> : <p className="admin-muted">Aucune annonce récente.</p>}
          </>}
        </section>
      </div>, document.body)}

      {createAdminOpen && createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateAdminOpen(false); }}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-admin-title">
          <div className="modal-heading"><div><span className="eyebrow">GESTION DES ACCÈS</span><h2 id="create-admin-title">Créer un administrateur</h2></div><button className="icon-button" onClick={() => setCreateAdminOpen(false)} aria-label="Fermer"><X size={19} /></button></div>
          <form className="stack-form" onSubmit={(event) => void createAdmin(event)}>
            <label className="form-field">Nom *<input name="nom" required autoComplete="family-name" /></label>
            <label className="form-field">Prénom<input name="prenom" autoComplete="given-name" /></label>
            <label className="form-field">Adresse e-mail *<input name="email" type="email" required autoComplete="email" /></label>
            <label className="form-field">Téléphone<input name="telephone" type="tel" autoComplete="tel" /></label>
            <label className="form-field">Mot de passe temporaire *<input name="motDePasse" type="password" required minLength={8} autoComplete="new-password" /></label>
            <button className="button button-primary button-full" type="submit" disabled={creatingAdmin}><Shield size={16} /> {creatingAdmin ? "Création…" : "Créer le compte administrateur"}</button>
          </form>
        </section>
      </div>, document.body)}
    </section>
  );
}