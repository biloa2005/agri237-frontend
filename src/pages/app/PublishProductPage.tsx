import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, MapPin, Sprout } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { agricultureApi, asList, text, type AnnouncementInput, type ApiRecord } from "../../api/agri.api.js";
import { PageHeading, formatCFA, getErrorMessage } from "../../components/app/ui.js";

const draftKey = "terrea-announcement-draft";

interface ProductDraft extends AnnouncementInput {
  unite: string;
  localisation: string;
  estDisponible: boolean;
  photoName?: string;
}

const emptyDraft: ProductDraft = {
  nom: "",
  description: "",
  prix: 0,
  unite: "kg",
  localisation: "",
  estDisponible: true,
  categorieId: "",
};

export function PublishProductPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductDraft>(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      return saved ? { ...emptyDraft, ...JSON.parse(saved) as Partial<ProductDraft> } : emptyDraft;
    } catch {
      return emptyDraft;
    }
  });
  const [photo, setPhoto] = useState<File>();
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [categories, setCategories] = useState<ApiRecord[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  async function loadCategories() {
    setCategoriesLoading(true);
    setCategoriesError("");
    try {
      const response = await agricultureApi.listCategories();
      setCategories(asList(response, ["categories", "items", "results"]));
    } catch (loadError) {
      setCategoriesError(getErrorMessage(loadError));
    } finally {
      setCategoriesLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function setField<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function saveDraft() {
    const { photoName: _photoName, ...draft } = form;
    localStorage.setItem(draftKey, JSON.stringify(draft));
    setDraftSaved(true);
    toast.success("Brouillon enregistré sur cet appareil.");
    window.setTimeout(() => setDraftSaved(false), 2500);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const categoryId = form.categorieId.trim();
    if (!categories.some((category) => text(category.id, text(category._id)) === categoryId)) {
      setError("Sélectionnez une catégorie existante dans la liste.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload: AnnouncementInput = {
        nom: form.nom.trim(),
        description: form.description.trim(),
        prix: Number(form.prix),
        categorieId: categoryId,
        ...(form.unite.trim() ? { unite: form.unite.trim() } : {}),
        ...(form.localisation.trim() ? { localisation: form.localisation.trim() } : {}),
        estDisponible: form.estDisponible,
      };
      const response = await agricultureApi.createAnnouncement(payload, photo);
      localStorage.removeItem(draftKey);
      toast.success("Votre annonce a été publiée.");
      const created = response !== null && typeof response === "object" ? response as { id?: unknown; annonce?: { id?: unknown } } : {};
      const id = created.annonce?.id ?? created.id;
      if (typeof id === "string") navigate(`/app/annonces/${encodeURIComponent(id)}`, { replace: true });
      else navigate("/app", { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-enter">
      <PageHeading
        title="Une nouvelle récolte à partager."
        subtitle="Créez votre annonce en quelques minutes. Les champs marqués * sont obligatoires."
        action={<button className="button button-outline" onClick={saveDraft}>{draftSaved ? "Brouillon enregistré" : "Enregistrer le brouillon"}</button>}
      />
      <form className="publish-layout" onSubmit={(event) => void submit(event)}>
        <div className="publish-form-column">
          <section className="panel form-section">
            <h2><span className="section-number">01</span> Votre produit</h2>
            <label className="upload-zone">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file && file.size > 5 * 1024 * 1024) {
                    setError("La photo doit peser moins de 5 Mo.");
                    event.target.value = "";
                    return;
                  }
                  setError("");
                  setPhoto(file);
                  setField("photoName", file?.name || "");
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setPreviewUrl(typeof reader.result === "string" ? reader.result : "");
                    reader.onerror = () => setError("Impossible de lire cette image.");
                    reader.readAsDataURL(file);
                  } else {
                    setPreviewUrl("");
                  }
                }}
              />
              {previewUrl ? <img className="upload-preview" src={previewUrl} alt="Aperçu de la photo du produit" /> : <span className="upload-icon"><ImagePlus size={23} /></span>}
              <span><strong>{photo?.name || form.photoName || "Ajouter une photo du produit"}</strong><small>JPG, PNG ou WEBP · 5 Mo maximum</small><span className="upload-action">Choisir une image</span></span>
            </label>
            <label className="form-field">Titre du produit *
              <input required minLength={2} maxLength={120} value={form.nom} onChange={(event) => setField("nom", event.target.value)} placeholder="Ex. Maïs jaune séché" />
            </label>
            <label className="form-field">Catégorie *
              <select required value={form.categorieId} onChange={(event) => setField("categorieId", event.target.value)} disabled={categoriesLoading || Boolean(categoriesError) || categories.length === 0}>
                <option value="">{categoriesLoading ? "Chargement des catégories…" : categoriesError ? "Catégories indisponibles" : categories.length === 0 ? "Aucune catégorie disponible" : "Choisir une catégorie"}</option>
                {categories.map((category, index) => {
                  const categoryId = text(category.id, text(category._id));
                  return categoryId ? <option key={categoryId} value={categoryId}>{text(category.nom, "Catégorie sans nom")}</option> : <option key={`category-${index}`} disabled value="">Catégorie sans identifiant</option>;
                })}
              </select>
              {categoriesError ? <small className="category-load-error">{categoriesError} <button type="button" className="text-button" onClick={() => void loadCategories()}>Réessayer</button></small> : <small>Choisissez une catégorie existante.</small>}
            </label>
            <label className="form-field">Description détaillée *
              <textarea required minLength={5} maxLength={5000} rows={5} value={form.description} onChange={(event) => setField("description", event.target.value)} placeholder="Décrivez votre récolte, sa provenance et ses particularités…" />
            </label>
          </section>
          <section className="panel form-section">
            <h2><span className="section-number">02</span> Prix & disponibilité</h2>
            <div className="form-grid-two">
              <label className="form-field">Prix (FCFA) *
                <input required type="number" min="0" step="any" value={form.prix || ""} onChange={(event) => setField("prix", Number(event.target.value))} placeholder="Ex. 15000" />
              </label>
              <label className="form-field">Unité (facultatif)
                <input value={form.unite} onChange={(event) => setField("unite", event.target.value)} placeholder="kg, sac 50kg, régime…" />
              </label>
              <label className="form-field">Commune / localité (facultatif)
                <span className="input-with-icon"><MapPin size={16} /><input value={form.localisation} onChange={(event) => setField("localisation", event.target.value)} placeholder="Ex. Obala, Centre" /></span>
              </label>
              <label className="form-field">Disponibilité
                <select value={form.estDisponible ? "true" : "false"} onChange={(event) => setField("estDisponible", event.target.value === "true")}>
                  <option value="true">Disponible maintenant</option><option value="false">Indisponible</option>
                </select>
              </label>
            </div>
          </section>
          <div className="publish-actions">
            <button type="button" className="button button-outline" onClick={() => navigate("/app")}><ArrowLeft size={16} /> Annuler</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Publication en cours…" : <>Publier mon produit <ArrowRight size={17} /></>}</button>
          </div>
        </div>
        <aside className="preview-column">
          <div className="panel live-preview"><span className="eyebrow">APERÇU DE L’ANNONCE</span>
            <div className="preview-image">{previewUrl ? <img src={previewUrl} alt="" /> : <Sprout size={48} />}</div>
            <h3>{form.nom || "Votre produit"}</h3>
            <p className="product-price">{formatCFA(form.prix)}<span> / {form.unite}</span></p>
            <p className="muted"><MapPin size={14} /> {form.localisation || "Votre localité"}</p>
            <span className="status-available">{form.estDisponible ? "Disponible" : "Indisponible"}</span>
          </div>
          <div className="hint-panel"><h3>Une annonce qui donne envie</h3><ul><li>Une photo nette et lumineuse</li><li>Un prix et une unité clairs</li><li>Une origine précise et transparente</li></ul></div>
        </aside>
      </form>
    </section>
  );
}
