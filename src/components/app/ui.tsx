import type { ReactNode } from "react";
import { AlertCircle, Check, LoaderCircle, RefreshCw } from "lucide-react";

export function PageHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Chargement…" }: { label?: string }) {
  return <div className="state-card"><LoaderCircle className="spin" size={25} /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-card state-error" role="alert">
      <AlertCircle size={21} /><span>{message}</span>
      {onRetry && <button className="button button-small" onClick={onRetry}><RefreshCw size={15} /> Réessayer</button>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return <div className="empty-state"><span className="empty-icon"><Check size={23} /></span><h2>{title}</h2><p>{description}</p>{action}</div>;
}

export function formatCFA(value: number): string {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value) + " FCFA";
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}
