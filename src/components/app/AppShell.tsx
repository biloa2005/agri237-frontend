import {
  BarChart3,
  ChevronDown,
  CircleHelp,
  LogIn,
  LogOut,
  MessageCircle,
  Plus,
  Shield,
  Sparkles,
  Sprout,
  Store,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.js";

const navigation = [
  { to: "/app", label: "Marché", icon: Store, end: true },
  { to: "/app/finances", label: "Finances", icon: BarChart3 },
  { to: "/app/messages", label: "Messages", icon: MessageCircle },
  { to: "/app/assistant", label: "Assistant agricole", icon: Sparkles },
];

const routeNames: Record<string, string> = {
  "/app": "Marketplace",
  "/app/finances": "Mon exploitation / Finances",
  "/app/sante": "Assistant agricole / Santé des cultures",
  "/app/messages": "Messagerie",
  "/app/assistant": "Assistant agricole",
  "/app/annonces/new": "Marketplace / Nouvelle annonce",
};

export function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const pageName =
    routeNames[location.pathname] ||
    (location.pathname.startsWith("/app/annonces/") ? "Marketplace / Détail du produit" : "Terrea");
  const displayName = [user?.prenom, user?.nom].filter(Boolean).join(" ") || "Mon compte";

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => navigate("/app")} aria-label="Terrea, accueil">
          <span className="brand-mark"><Sprout size={21} /></span>
          <span>terrea</span>
        </button>
        <div className="sidebar-caption">ESPACE PRODUCTEUR</div>
        <nav className="side-nav" aria-label="Navigation principale">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{label}</span>
              {label === "Messages" && <span className="nav-count">•</span>}
            </NavLink>
          ))}
          <NavLink
            to="/app/sante"
            className={({ isActive }) => `nav-sub-link${isActive ? " active" : ""}`}
          >
            <Sprout size={16} strokeWidth={1.9} />
            <span>Santé des cultures</span>
          </NavLink>
        </nav>
        <button className="button button-primary sidebar-publish" onClick={() => navigate("/app/annonces/new")}>
          <Plus size={18} /> Publier un produit
        </button>
        <div className="sidebar-spacer" />
        <div className="season-note">
          <Sprout size={20} />
          <strong>La saison se prépare.</strong>
          <span>Retrouvez vos conseils de culture au même endroit.</span>
        </div>
        <button className="help-link" type="button" onClick={() => navigate("/app/assistant")}>
          <CircleHelp size={18} /> Centre d’aide
        </button>
        <div className="sidebar-footer">Votre espace agricole, simplement.</div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-mobile-brand"><Sprout size={18} /> terrea</div>
          <div className="breadcrumb">{pageName}</div>
          <div className="topbar-actions">
            {user ? <>
              <button type="button" className="farm-switch" title="Profil actif">
                <Sprout size={18} /><span>{user.estAgriculteur ? "Mon exploitation" : "Espace acheteur"}</span>
                <ChevronDown size={15} />
              </button>
              <div className="user-menu">
                <span className="avatar">{displayName.slice(0, 1).toUpperCase()}</span>
                <span className="user-name">{displayName}</span>
                <button
                  type="button"
                  className="icon-button logout-button"
                  onClick={logout}
                  aria-label="Se déconnecter"
                  title="Se déconnecter"
                >
                  <LogOut size={17} />
                </button>
              </div>
              {user.role === "ADMIN" && (
                <button type="button" className="icon-button" onClick={() => navigate("/admin")} aria-label="Administration">
                  <Shield size={17} />
                </button>
              )}
            </> : <button
              type="button"
              className="button button-outline button-small"
              onClick={() => navigate("/auth", { state: { from: location } })}
            >
              <LogIn size={16} /> Se connecter
            </button>}
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>

      <nav className="mobile-nav" aria-label="Navigation mobile">
        {navigation.slice(0, 2).map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}
          >
            <Icon size={19} />
            <span>{label === "Assistant agricole" ? "Assistant" : label}</span>
          </NavLink>
        ))}
        <button className="mobile-nav-link mobile-add" onClick={() => navigate("/app/annonces/new")} aria-label="Publier un produit">
          <Plus size={19} /><span>Publier</span>
        </button>
        {navigation.slice(2).map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}
          >
            <Icon size={19} />
            <span>{label === "Assistant agricole" ? "Assistant" : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
