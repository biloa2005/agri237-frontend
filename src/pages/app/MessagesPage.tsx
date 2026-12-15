import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ImagePlus, MessageCircle, Search, Send, Trash2, UserRound, X } from "lucide-react";
import { agricultureApi, asList, asRecord, text, type ApiRecord } from "../../api/agri.api.js";
import { useAuth } from "../../context/AuthContext.js";
import { EmptyState, ErrorState, LoadingState, PageHeading, getErrorMessage } from "../../components/app/ui.js";

function getId(record: ApiRecord) {
  return text(record.id, text(record._id));
}

function getPersonName(conversation: ApiRecord) {
  const other = asRecord(conversation.interlocuteur ?? conversation.destinataire ?? conversation.participant ?? conversation.utilisateur);
  return text(other.nom, text(conversation.nomInterlocuteur, text(conversation.titre, "Conversation")));
}

export function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ApiRecord[]>([]);
  const [messages, setMessages] = useState<ApiRecord[]>([]);
  const [activeId, setActiveId] = useState("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState<File>();
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    setError("");
    try {
      const response = await agricultureApi.listConversations();
      const list = asList(response, ["conversations", "items", "results"]);
      setConversations(list);
      setActiveId((current) => current && list.some((item) => getId(item) === current) ? current : getId(list[0] || {}));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    setMessagesLoading(true);
    try {
      const response = await agricultureApi.listMessages(conversationId);
      setMessages(asList(response, ["messages", "items", "results"]));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => { void loadConversations(); }, [loadConversations]);
  useEffect(() => { void loadMessages(activeId); }, [activeId, loadMessages]);
  useEffect(() => {
    if (!activeId) return;
    const timer = window.setInterval(() => { void loadMessages(activeId); }, 20000);
    return () => window.clearInterval(timer);
  }, [activeId, loadMessages]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const activeConversation = conversations.find((item) => getId(item) === activeId);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId || (!draft.trim() && !image)) return;
    setSending(true);
    setError("");
    try {
      await agricultureApi.sendMessage(activeId, draft.trim(), image);
      setDraft("");
      setImage(undefined);
      await loadMessages(activeId);
    } catch (sendError) {
      setError(getErrorMessage(sendError));
    } finally {
      setSending(false);
    }
  }

  async function removeMessage(message: ApiRecord) {
    const id = getId(message);
    if (!id || !window.confirm("Supprimer ce message ?")) return;
    try {
      await agricultureApi.deleteMessage(id);
      await loadMessages(activeId);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  }

  const visibleConversations = conversations.filter((item) => getPersonName(item).toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="page-enter">
      <PageHeading title="Des échanges qui portent leurs fruits." subtitle="Vos conversations avec les producteurs et les acheteurs." />
      {error && <ErrorState message={error} onRetry={() => activeId ? void loadMessages(activeId) : void loadConversations()} />}
      {loading ? <LoadingState label="Chargement de vos conversations…" /> : <div className={`inbox panel${activeId ? " has-active" : ""}`}>
        <aside className="conversation-list">
          <label className="search-field conversation-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une conversation" aria-label="Rechercher une conversation" /></label>
          <div className="conversation-filter">Toutes <span>{conversations.length}</span></div>
          {visibleConversations.length === 0 ? <div className="conversation-empty"><strong>Aucune conversation pour le moment.</strong><small>Ouvrez une annonce pour contacter son producteur.</small></div> : visibleConversations.map((conversation, index) => {
            const id = getId(conversation) || `conversation-${index}`;
            const preview = asRecord(conversation.dernierMessage ?? conversation.lastMessage);
            return <button key={id} className={`conversation-item${activeId === getId(conversation) ? " selected" : ""}`} onClick={() => setActiveId(getId(conversation))}>
              <span className="avatar avatar-large"><UserRound size={20} /></span>
              <span className="conversation-item-copy"><strong>{getPersonName(conversation)}</strong><small>{text(preview.contenu, text(conversation.dernierMessageTexte, "Ouvrir la conversation"))}</small></span>
              <span className="conversation-time">{text(preview.createdAt, "") ? new Date(text(preview.createdAt)).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : ""}</span>
            </button>;
          })}
        </aside>
        <div className="chat-panel">
          {activeConversation ? <>
            <header className="chat-header">
              <button className="icon-button mobile-chat-back" onClick={() => setActiveId("")} aria-label="Retour aux conversations"><ArrowLeft size={18} /></button>
              <span className="avatar"><UserRound size={19} /></span><div><strong>{getPersonName(activeConversation)}</strong><small>Conversation privée</small></div>
            </header>
            <div className="message-stream">
              {messagesLoading && messages.length === 0 ? <LoadingState label="Chargement des messages…" /> : messages.length === 0 ? <EmptyState title="Le premier mot compte." description="Écrivez votre premier message pour démarrer la conversation." /> : messages.map((message, index) => {
                const senderId = text(message.auteurId, text(asRecord(message.auteur).id, text(message.expediteurId)));
                const own = senderId && senderId === user?.id;
                const messageId = getId(message) || `${index}`;
                const imageUrl = text(message.imageUrl, text(message.image));
                return <div key={messageId} className={`message-row${own ? " own" : ""}`}>
                  <div className="message-bubble">
                    {text(message.contenu) && <p>{text(message.contenu)}</p>}
                    {imageUrl && <img className="message-image" src={imageUrl} alt="Image partagée dans la conversation" />}
                    <div className="message-meta"><time>{text(message.createdAt, text(message.date)) ? new Date(text(message.createdAt, text(message.date))).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}</time>{own && <button className="message-delete" onClick={() => void removeMessage(message)} aria-label="Supprimer mon message"><Trash2 size={12} /></button>}</div>
                  </div>
                </div>;
              })}
              <div ref={messagesEndRef} />
            </div>
            <form className="message-composer" onSubmit={(event) => void send(event)}>
              {image && <div className="selected-file">{image.name}<button type="button" onClick={() => setImage(undefined)} aria-label="Retirer la photo"><X size={14} /></button></div>}
              <div className="composer-row">
                <label className="icon-button attach-button" aria-label="Joindre une image"><ImagePlus size={19} /><input type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0])} /></label>
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Écrivez votre message…" aria-label="Votre message" />
                <button className="send-button" type="submit" disabled={sending || (!draft.trim() && !image)} aria-label="Envoyer"><Send size={17} /></button>
              </div>
            </form>
          </> : <div className="chat-placeholder"><MessageCircle size={34} /><h2>Vos échanges, au même endroit.</h2><p>Sélectionnez une conversation existante pour poursuivre vos échanges.</p></div>}
        </div>
      </div>}
    </section>
  );
}
