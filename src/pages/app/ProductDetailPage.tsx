import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LogIn, MapPin, MessageCircle, Pencil, ShieldCheck, Sprout, Star, Trash2, X } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import { agricultureApi, asList, asRecord, getAnnouncementPhotos, numeric, text, type ApiRecord } from "../../api/agri.api.js";
import { useAuth } from "../../context/AuthContext.js";
import { EmptyState, ErrorState, LoadingState, formatCFA, getErrorMessage } from "../../components/app/ui.js";
import { AnnouncementImage } from "../../components/app/AnnouncementImage.js";

function unwrapProduct(value: unknown): ApiRecord {
  const record = asRecord(value);
  return asRecord(record.annonce ?? record.product ?? record);
}

function getId(record: ApiRecord) {
  return text(record.id, text(record._id));
}

export function ProductDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ApiRecord>({});
  const [reviews, setReviews] = useState<ApiRecord[]>([]);
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [editingReviewId, setEditingReviewId] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState("");

  const seller = asRecord(product.vendeur ?? product.agriculteur ?? product.utilisateur);
  const sellerId = text(product.vendeurId, text(seller.id));
  const isOwner = Boolean(user?.id && sellerId === user.id);
  const photos = getAnnouncementPhotos(product);
  const image = photos.find((photo) => photo.url === selectedPhoto)?.url ?? photos[0]?.url ?? "";

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await agricultureApi.getAnnouncement(id);
      const found = unwrapProduct(response);
      setProduct(found);
      setSelectedPhoto("");
      const farmerId = text(found.vendeurId, text(asRecord(found.vendeur ?? found.agriculteur).id));
      if (farmerId) {
        const reviewResponse = await agricultureApi.listReviews(farmerId);
        const reviewRecord = asRecord(reviewResponse);
        setReviews(asList(reviewResponse, ["avis", "reviews", "items", "results"]));
        setAverage(numeric(reviewRecord.noteMoyenne ?? reviewRecord.moyenne));
      }
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void loadProduct(); }, [loadProduct]);

  function requestSignIn() {
    navigate("/auth", { state: { from: location } });
  }

  async function contactSeller() {
    if (!user) {
      requestSignIn();
      return;
    }
    if (!sellerId) {
      setError("Le serveur n’a pas fourni l’identifiant du producteur.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await agricultureApi.createConversation({
        destinataireId: sellerId,
        produitId: id,
        messageInitial: `Bonjour, je vous contacte au sujet de votre annonce « ${text(product.nom, "votre produit")} ».`,
      });
      navigate("/app/messages");
    } catch (contactError) {
      setError(getErrorMessage(contactError));
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      requestSignIn();
      return;
    }
    if (!sellerId) return;
    setBusy(true);
    setError("");
    try {
      if (editingReviewId) {
        await agricultureApi.updateReview(editingReviewId, { note: rating, commentaire: reviewText.trim() || undefined });
      } else {
        await agricultureApi.createReview({ agriculteurId: sellerId, note: rating, commentaire: reviewText.trim() || undefined });
      }
      setEditingReviewId("");
      setReviewText("");
      await loadProduct();
    } catch (reviewError) {
      setError(getErrorMessage(reviewError));
    } finally {
      setBusy(false);
    }
  }

  async function removeReview(reviewId: string) {
    if (!window.confirm("Supprimer votre avis ?")) return;
    setBusy(true);
    setError("");
    try {
      await agricultureApi.deleteReview(reviewId);
      setEditingReviewId("");
      setReviewText("");
      await loadProduct();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setBusy(false);
    }
  }

  async function updateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const rawPrice = Number(values.get("prix"));
    const categoryId = String(values.get("categorieId") || "").trim();
    setBusy(true);
    setError("");
    try {
      await agricultureApi.updateAnnouncement(id, {
        nom: String(values.get("nom") || "").trim(),
        description: String(values.get("description") || "").trim(),
        prix: rawPrice,
        unite: String(values.get("unite") || ""),
        localisation: String(values.get("localisation") || "").trim(),
        categorieId: categoryId,
        estDisponible: values.get("estDisponible") === "on",
      });
      setEditing(false);
      await loadProduct();
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct() {
    if (!window.confirm("Supprimer définitivement cette annonce ?")) return;
    setBusy(true);
    setError("");
    try {
      await agricultureApi.deleteAnnouncement(id);
      navigate("/app", { replace: true });
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      setBusy(false);
    }
  }

  if (loading) return <LoadingState label="Chargement de l’annonce…" />;
  if (error && !getId(product)) return <ErrorState message={error} onRetry={() => void loadProduct()} />;

  const category = asRecord(product.categorie);
  const sellerName = [text(seller.prenom), text(seller.nom)].filter(Boolean).join(" ") || text(seller.nom, "Producteur");

  return (
    <section className="page-enter">
      {error && <ErrorState message={error} onRetry={() => void loadProduct()} />}
      <div className="detail-topline"><button className="text-button" onClick={() => navigate("/app")}><ArrowLeft size={17} /> Retour au marché</button>
        {isOwner && <div className="detail-owner-actions"><button className="button button-outline" onClick={() => setEditing(true)}><Pencil size={15} /> Modifier</button><button className="button button-outline danger-outline" onClick={() => void deleteProduct()} disabled={busy}><Trash2 size={15} /> Supprimer</button></div>}
      </div>
      <div className="detail-main-grid">
        <div>
          <div className="detail-photo-wrap">
            {image ? <AnnouncementImage key={image} src={image} alt={text(product.nom, "Photo du produit")} className="detail-photo" /> : <div className="detail-photo-placeholder"><span>Récolte locale</span></div>}
          </div>
          {photos.length > 1 && <div className="detail-photo-gallery" aria-label="Photos du produit">{photos.map((photo, index) => <button key={photo.id || photo.url} type="button" className={`detail-photo-thumb${image === photo.url ? " selected" : ""}`} onClick={() => setSelectedPhoto(photo.url)} aria-label={`Afficher la photo ${index + 1}`} aria-pressed={image === photo.url}><AnnouncementImage src={photo.url} alt="" /></button>)}</div>}
        </div>
        <div className="detail-copy">
          <div className="detail-badges"><span className="badge">{text(category.nom, text(product.categorieNom, "Récolte"))}</span><span className={`badge ${product.estDisponible === false ? "badge-muted" : ""}`}>{product.estDisponible === false ? "Indisponible" : "Disponible"}</span></div>
          <h1>{text(product.nom, "Produit agricole")}</h1>
          <p className="location-line"><MapPin size={17} /> {text(product.localisation, "Localisation non précisée")}</p>
          <p className="detail-price">{formatCFA(numeric(product.prix))}<span> / {text(product.unite, "unité")}</span></p>
          <p className="detail-description">{text(product.description, "Le producteur n’a pas encore ajouté de description.")}</p>
          <div className="detail-specs"><div><span>Producteur</span><strong>{sellerName}</strong></div><div><span>État</span><strong>{product.estDisponible === false ? "Indisponible" : "Disponible"}</strong></div><div><span>Récolte publiée</span><strong>{text(product.createdAt) ? new Date(text(product.createdAt)).toLocaleDateString("fr-FR", { dateStyle: "long" }) : "Annonce Terrea"}</strong></div></div>
          {!isOwner && <><button className="button button-primary button-full contact-button" onClick={() => user ? void contactSeller() : requestSignIn()} disabled={busy || product.estDisponible === false}>{user ? <MessageCircle size={17} /> : <LogIn size={17} />} {busy ? "Ouverture de la conversation…" : user ? "Contacter le producteur" : "Se connecter pour contacter"}</button><small className="detail-footnote">Échangez directement avec le producteur avant tout achat.</small></>}
        </div>
      </div>
      <div className="detail-lower-grid">
        <section className="panel seller-card"><div className="seller-title"><div className="avatar avatar-large">{sellerName.slice(0, 1).toUpperCase()}</div><div><span className="eyebrow">PRODUCTEUR</span><h2>{sellerName}</h2></div><ShieldCheck size={19} /></div><div className="seller-rating"><Star size={16} fill="currentColor" /> {average ? `${average.toFixed(1)} / 5` : "Pas encore noté"} <span>·</span> {reviews.length} avis</div>
          {reviews.length === 0 ? <EmptyState title="Aucun avis pour le moment." description="Après votre échange, vous pourrez partager votre expérience." /> : reviews.slice(0, 4).map((review, index) => {
            const reviewId = getId(review);
            const authorId = text(review.auteurId, text(asRecord(review.auteur ?? review.utilisateur).id));
            const ownReview = Boolean(user?.id && authorId === user.id);
            return <article className="review-item" key={reviewId || index}><div className="review-review-top"><div className="review-stars">{Array.from({ length: 5 }, (_, star) => <Star key={star} size={13} fill={star < numeric(review.note) ? "currentColor" : "none"} />)}</div>{ownReview && reviewId && <div className="review-actions"><button className="icon-button" aria-label="Modifier mon avis" onClick={() => { setEditingReviewId(reviewId); setRating(numeric(review.note) || 5); setReviewText(text(review.commentaire)); }}><Pencil size={14} /></button><button className="icon-button danger-action" aria-label="Supprimer mon avis" onClick={() => void removeReview(reviewId)}><Trash2 size={14} /></button></div>}</div><p>{text(review.commentaire, "Aucun commentaire ajouté.")}</p></article>;
          })}
          {!isOwner && sellerId && (user ? <form className="review-form" onSubmit={(event) => void submitReview(event)}><h3>{editingReviewId ? "Modifier mon avis" : "Évaluer ce producteur"}</h3><div className="rating-picker" role="radiogroup" aria-label="Votre note">{[1, 2, 3, 4, 5].map((score) => <button key={score} type="button" aria-label={`${score} étoile${score > 1 ? "s" : ""}`} aria-pressed={rating === score} onClick={() => setRating(score)}><Star size={20} fill={score <= rating ? "currentColor" : "none"} /></button>)}</div><textarea rows={2} value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Votre commentaire (facultatif)" /><div className="review-form-actions"><button className="button button-outline" type="submit" disabled={busy}>{editingReviewId ? "Mettre à jour mon avis" : "Envoyer mon avis"} <ArrowRight size={15} /></button>{editingReviewId && <button className="text-button" type="button" onClick={() => { setEditingReviewId(""); setReviewText(""); }}>Annuler</button>}</div></form> : <div className="review-form"><h3>Évaluer ce producteur</h3><p className="muted">Connectez-vous pour partager votre expérience.</p><button className="button button-outline" type="button" onClick={requestSignIn}><LogIn size={15} /> Se connecter pour laisser un avis</button></div>)}
        </section>
        <section className="conservation-detail"><Sprout size={22} /><h2>Achetez en confiance.</h2><p>Échangez avec le producteur pour confirmer la disponibilité, la quantité et les modalités de retrait ou de livraison.</p><button className="text-button" onClick={() => navigate("/app/assistant")}>Conseils de conservation <ArrowRight size={15} /></button></section>
      </div>
      {editing && createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(false); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="edit-product-title"><div className="modal-heading"><div><span className="eyebrow">VOTRE ANNONCE</span><h2 id="edit-product-title">Modifier le produit</h2></div><button className="icon-button" onClick={() => setEditing(false)} aria-label="Fermer"><X size={19} /></button></div><form className="stack-form" onSubmit={(event) => void updateProduct(event)}><label className="form-field">Nom<input name="nom" required minLength={2} defaultValue={text(product.nom)} /></label><label className="form-field">Description<textarea name="description" rows={3} required minLength={5} defaultValue={text(product.description)} /></label><label className="form-field">Prix (FCFA)<input name="prix" type="number" min="1" required defaultValue={numeric(product.prix)} /></label><label className="form-field">Unité<input name="unite" defaultValue={text(product.unite, "kg")} /></label><label className="form-field">Localisation<input name="localisation" defaultValue={text(product.localisation)} /></label><label className="form-field">Identifiant de catégorie<input name="categorieId" required defaultValue={text(product.categorieId, text(category.id))} /></label><label className="form-checkbox"><input type="checkbox" name="estDisponible" defaultChecked={product.estDisponible !== false} /> Annonce disponible</label><button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"}</button></form></section></div>, document.body)}
    </section>
  );
}
