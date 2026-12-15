import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, Plus, Send, Sparkles, Sprout, Trash2, UserRound, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { agricultureApi, asList, asRecord, text, type ApiRecord } from "../../api/agri.api.js";
import { EmptyState, ErrorState, LoadingState, PageHeading, getErrorMessage } from "../../components/app/ui.js";

function getId(record: ApiRecord) {
  return text(record.id, text(record._id));
}

export function AssistantPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ApiRecord[]>([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<ApiRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [newSessionOpen, setNewSessionOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadSessions = useCallback(async () => {
    setError("");
    try {
      const response = await agricultureApi.listAssistantSessions();
      const list = asList(response, ["sessions", "items", "results"]);
      setSessions(list);
      setActiveId((current) => current && list.some((item) => getId(item) === current) ? current : getId(list[0] || {}));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (sessionId: string) => {
    if (!sessionId) {
      setMessages([]);
      return;
    }
    try {
      const response = await agricultureApi.listAssistantMessages(sessionId);
      setMessages(asList(response, ["messages", "items", "results"]));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    }
  }, []);

  useEffect(() => { void loadSessions(); }, [loadSessions]);
  useEffect(() => { void loadMessages(activeId); }, [activeId, loadMessages]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function createSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") || "").trim() || "Nouvelle discussion";
    setError("");
    try {
      const response = await agricultureApi.createAssistantSession(title);
      const result = asRecord(response);
      const created = asRecord(result.session);
      const id = getId(created) || getId(result);
      await loadSessions();
      if (id) setActiveId(id);
      setNewSessionOpen(false);
      toast.success("Discussion créée.");
    } catch (createError) {
      toast.error(getErrorMessage(createError));
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    setSending(true);
    setError("");
    try {
      let sessionId = activeId;
      if (!sessionId) {
        const createdResponse = await agricultureApi.createAssistantSession(content.slice(0, 60));
        const result = asRecord(createdResponse);
        const created = asRecord(result.session);
        sessionId = getId(created) || getId(result);
        if (!sessionId) throw new Error("Le serveur n’a pas retourné l’identifiant de la discussion.");
        setActiveId(sessionId);
      }
      setDraft("");
      await agricultureApi.sendAssistantMessage(sessionId, content);
      await Promise.all([loadMessages(sessionId), loadSessions()]);
    } catch (sendError) {
      toast.error(getErrorMessage(sendError));
      setDraft(content);
    } finally {
      setSending(false);
    }
  }

  async function deleteSession(sessionId: string) {
    if (!window.confirm("Supprimer cette discussion et son historique ?")) return;
    try {
      await agricultureApi.deleteAssistantSession(sessionId);
      if (activeId === sessionId) {
        setActiveId("");
        setMessages([]);
      }
      await loadSessions();
      toast.success("Discussion supprimée.");
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    }
  }

  const activeSession = sessions.find((session) => getId(session) === activeId);

  return (
    <section className="page-enter">
      <PageHeading title="Un coup de main, au fil des saisons." subtitle="Votre assistant pour comprendre, prévenir et mieux conserver."
        action={<button className="button button-outline" onClick={() => navigate("/app/sante")}><Sprout size={17} /> Santé des cultures</button>} />
      {error && <ErrorState message={error} onRetry={() => activeId ? void loadMessages(activeId) : void loadSessions()} />}
      {loading ? <LoadingState label="Préparation de votre assistant…" /> : <div className="assistant-layout">
        <section className="panel assistant-chat">
          <div className="assistant-chat-heading"><span className="assistant-mark"><Sparkles size={20} /></span><div><h2>L’assistant Terrea</h2><p>Cultures · Maladies · Conservation · Finances</p></div>{activeSession && <button className="icon-button danger-action" onClick={() => void deleteSession(activeId)} aria-label="Supprimer cette discussion"><Trash2 size={16} /></button>}</div>
          <div className="assistant-messages">
            {!activeId ? <EmptyState title="Des conseils pensés pour vous." description="Démarrez une discussion pour poser votre première question à l’assistant." action={<button className="button button-primary" onClick={() => setNewSessionOpen(true)}><Plus size={16} /> Nouvelle discussion</button>} /> :
              messages.length === 0 ? <div className="assistant-welcome"><span className="assistant-mark"><Sprout size={24} /></span><h2>Comment puis-je vous aider ?</h2><p>Posez une question sur vos cultures, la conservation de vos récoltes ou votre suivi financier.</p><div className="suggestion-chips">{["Comment conserver mes récoltes ?", "Comment suivre mes dépenses ?", "Que vérifier sur mes cultures ?"].map((suggestion) => <button key={suggestion} onClick={() => setDraft(suggestion)}>{suggestion}</button>)}</div></div> :
                messages.map((message, index) => {
                  const role = text(message.role, text(message.type, text(message.expediteur)));
                  const own = ["user", "utilisateur", "USER"].includes(role);
                  const content = text(message.contenu, text(message.content, text(message.message, text(message.reponse))));
                  return <div key={getId(message) || `${index}`} className={`assistant-message${own ? " own" : ""}`}>
                    <span className="assistant-message-avatar">{own ? <UserRound size={15} /> : <Sparkles size={15} />}</span>
                    <div className="assistant-message-content"><div>{content}</div><small>{text(message.createdAt, text(message.date)) ? new Date(text(message.createdAt, text(message.date))).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : ""}</small></div>
                  </div>;
                })}
            <div ref={bottomRef} />
          </div>
          <form className="assistant-composer" onSubmit={(event) => void sendMessage(event)}>
            <textarea rows={2} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Posez votre question agricole…" aria-label="Votre question à l’assistant" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} />
            <button type="submit" className="send-button" disabled={sending || !draft.trim()} aria-label="Envoyer la question">{sending ? <span className="button-spinner" /> : <Send size={17} />}</button>
          </form>
          <p className="assistant-disclaimer">L’assistant peut se tromper. Pour toute décision importante sur vos cultures, faites vérifier les conseils par un spécialiste local.</p>
        </section>
        <aside className="assistant-aside">
          <section className="hint-panel advice-card"><Sprout size={21} /><h2>Des conseils qui vous ressemblent.</h2><p>Posez vos questions sur les cultures, la conservation ou vos finances. L’assistant s’appuie sur votre contexte financier disponible.</p><button className="text-button" onClick={() => setNewSessionOpen(true)}>Démarrer une discussion <ArrowRight size={15} /></button></section>
          <section className="panel session-panel"><h3>Vos discussions</h3>{sessions.length === 0 ? <p className="muted">Vos échanges apparaîtront ici.</p> : sessions.map((session, index) => {
            const id = getId(session) || `${index}`;
            return <div key={id} className={`session-row${activeId === getId(session) ? " current" : ""}`}><button onClick={() => setActiveId(getId(session))}><strong>{text(session.titre, "Discussion agricole")}</strong><small>{text(session.updatedAt, text(session.createdAt)) ? new Date(text(session.updatedAt, text(session.createdAt))).toLocaleDateString("fr-FR") : "Discussion"}</small></button><button className="icon-button danger-action" onClick={() => void deleteSession(id)} aria-label="Supprimer la discussion"><Trash2 size={14} /></button></div>;
          })}<button className="text-button session-new" onClick={() => setNewSessionOpen(true)}><Plus size={15} /> Nouvelle discussion</button></section>
          <section className="expert-note"><BookOpen size={19} /><div><strong>Besoin d’un regard expert ?</strong><p>Un doute persiste ? Échangez avec un conseiller agricole local.</p></div></section>
        </aside>
      </div>}
      {newSessionOpen && createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setNewSessionOpen(false); }}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="new-session-title">
          <div className="modal-heading"><div><span className="eyebrow">ASSISTANT TERREA</span><h2 id="new-session-title">Nouvelle discussion</h2></div><button className="icon-button" onClick={() => setNewSessionOpen(false)} aria-label="Fermer"><X size={19} /></button></div>
          <form className="stack-form" onSubmit={(event) => void createSession(event)}><label className="form-field">Sujet de la discussion<input name="title" maxLength={100} placeholder="Ex. Conservation des tomates" /></label><button className="button button-primary button-full" type="submit">Créer la discussion <ArrowRight size={16} /></button></form>
        </section>
      </div>, document.body)}
    </section>
  );
}
