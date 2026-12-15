import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { agricultureApi, asList, asRecord, numeric, text, type ApiRecord } from "../../api/agri.api.js";
import { ErrorState, formatCFA, LoadingState } from "../../components/app/ui.js";

const pageSize = 12;

function recordId(record: ApiRecord) {
  return text(record.id, text(record._id));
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

export function AdminAnnouncementsPanel() {
  const [announcements, setAnnouncements] = useState<ApiRecord[]>([]);
  const [categories, setCategories] = useState<ApiRecord[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [availability, setAvailability] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnnouncements = useCallback(async (nextPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const response = await agricultureApi.listDashboardAnnouncements({
        page: nextPage,
        limit: pageSize,
        recherche: appliedSearch.trim() || undefined,
        categorieId: categoryId || undefined,
        disponible: availability || undefined,
      });
      setAnnouncements(asList(response, ["annonces", "items", "results"]));
      const pagination = listPagination(response);
      setTotal(pagination.total);
      setTotalPages(pagination.totalPages);
      setPage(nextPage);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger les annonces.");
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, availability, categoryId]);

  useEffect(() => {
    void agricultureApi.listCategories().then((response) => {
      setCategories(asList(response, ["categories", "items", "results"]));
    }).catch(() => setCategories([]));
  }, []);
  useEffect(() => { void loadAnnouncements(1); }, [loadAnnouncements]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(search);
  }

  function clearFilters() {
    setSearch("");
    setAppliedSearch("");
    setCategoryId("");
    setAvailability("");
  }

  return (
    <section className="admin-workspace">
      <div className="admin-section-heading"><div><h2>Annonces</h2><p>{total} annonce{total === 1 ? "" : "s"} au total</p></div></div>
      <form className="admin-announcement-filters" onSubmit={applyFilters}>
        <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nom du produit ou vendeur" aria-label="Rechercher une annonce" /></label>
        <select aria-label="Filtrer par catégorie" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}><option value="">Toutes les catégories</option>{categories.map((category, index) => { const id = recordId(category); return <option key={id || index} value={id}>{text(category.nom, "Catégorie sans nom")}</option>; })}</select>
        <select aria-label="Filtrer par disponibilité" value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="">Tous les statuts</option><option value="true">Disponible</option><option value="false">Indisponible</option></select>
        <button className="button button-outline" type="submit">Filtrer</button>
        <button className="text-button" type="button" onClick={clearFilters}>Effacer</button>
      </form>
      {error && <ErrorState message={error} onRetry={() => void loadAnnouncements(page)} />}
      {loading ? <LoadingState label="Chargement des annonces…" /> : announcements.length === 0 ? (
        <div className="panel admin-list-empty"><Search size={24} /><p>Aucune annonce ne correspond à ces filtres.</p></div>
      ) : <>
        <div className="panel admin-data-panel"><div className="table-scroll"><table className="admin-data-table"><thead><tr><th>Produit</th><th>Producteur</th><th>Catégorie</th><th>Prix</th><th>Disponibilité</th><th>Localisation</th></tr></thead><tbody>
          {announcements.map((announcement, index) => {
            const id = recordId(announcement);
            const seller = asRecord(announcement.vendeur ?? announcement.agriculteur ?? announcement.utilisateur);
            const category = asRecord(announcement.categorie);
            const sellerName = [text(seller.prenom), text(seller.nom, text(announcement.vendeurNom))].filter(Boolean).join(" ") || "—";
            return <tr key={id || index}>
              <td><strong>{text(announcement.nom, "Annonce sans titre")}</strong><small>{id || "Identifiant indisponible"}</small></td>
              <td>{sellerName}</td>
              <td>{text(category.nom, text(announcement.categorieNom, "—"))}</td>
              <td className="admin-price">{formatCFA(numeric(announcement.prix))}<small> / {text(announcement.unite, "unité")}</small></td>
              <td><span className={`admin-status ${announcement.estDisponible === false ? "suspended" : "active"}`}>{announcement.estDisponible === false ? "Indisponible" : "Disponible"}</span></td>
              <td><span className="admin-location"><MapPin size={14} />{text(announcement.localisation, "—")}</span></td>
            </tr>;
          })}
        </tbody></table></div></div>
        <div className="admin-pagination"><span>Page {page} sur {totalPages}</span><div><button className="icon-button" aria-label="Page précédente" disabled={page <= 1 || loading} onClick={() => void loadAnnouncements(page - 1)}><ChevronLeft size={18} /></button><button className="icon-button" aria-label="Page suivante" disabled={page >= totalPages || loading} onClick={() => void loadAnnouncements(page + 1)}><ChevronRight size={18} /></button></div></div>
      </>}
    </section>
  );
}