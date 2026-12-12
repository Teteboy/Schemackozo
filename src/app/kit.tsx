import { createContext, FormEvent, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/services/api";
import { useSite } from "@/site/lang";

/* ───────── Langue ───────── */
export function useT() {
  const { lang } = useSite();
  const t = useCallback((fr: string, en: string) => (lang === "fr" ? fr : en), [lang]);
  return { t, lang };
}

/* ───────── Formats ───────── */
export function useFmt() {
  const { lang } = useSite();
  return useMemo(() => {
    const loc = lang === "fr" ? "fr-FR" : "en-GB";
    const num = (n: number | string | null | undefined) => new Intl.NumberFormat(loc).format(Number(n || 0)).replace(/[  ]/g, " ");
    const money = (n: number | string | null | undefined) => `${num(n)} ${lang === "fr" ? "FCFA" : "XAF"}`;
    const date = (d?: string | Date | null) => (d ? new Intl.DateTimeFormat(loc, { day: "2-digit", month: "short", year: "numeric" }).format(new Date(d)) : "—");
    const time = (d?: string | Date | null) => (d ? new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit" }).format(new Date(d)) : "—");
    const dateTime = (d?: string | Date | null) => (d ? `${date(d)} ${time(d)}` : "—");
    const ago = (d?: string | Date | null) => {
      if (!d) return "—";
      const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
      const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
      if (Math.abs(s) < 60) return rtf.format(-s, "second");
      if (Math.abs(s) < 3600) return rtf.format(-Math.round(s / 60), "minute");
      if (Math.abs(s) < 86400) return rtf.format(-Math.round(s / 3600), "hour");
      if (Math.abs(s) < 86400 * 30) return rtf.format(-Math.round(s / 86400), "day");
      return date(d);
    };
    const hours = (min: number) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
    return { num, money, date, time, dateTime, ago, hours };
  }, [lang]);
}

export const isoDay = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const initials = (name?: string | null) => (name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

/* ───────── Toasts ───────── */
type ToastKind = "success" | "error" | "info";
interface ToastCtx { push: (kind: ToastKind, msg: string) => void }
const ToastContext = createContext<ToastCtx>({ push: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; kind: ToastKind; msg: string }[]>([]);
  const push = useCallback((kind: ToastKind, msg: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, kind, msg }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4500);
  }, []);
  const tone = { success: "border-emerald-300 bg-emerald-50 text-emerald-900", error: "border-red-300 bg-red-50 text-red-900", info: "border-azur-200 bg-azur-50 text-azur-800" };
  const icon = { success: "ri-checkbox-circle-line", error: "ri-error-warning-line", info: "ri-information-line" };
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} role="status" className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-n2 ${tone[i.kind]}`}>
            <i className={`${icon[i.kind]} mt-0.5 text-lg`} aria-hidden /><span>{i.msg}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ───────── Données ───────── */
export function errMsg(e: unknown, fallback = "Une erreur est survenue") {
  const x = e as any;
  const zod = x?.response?.data?.errors;
  if (Array.isArray(zod) && zod[0]?.message) return `${zod[0].path?.join?.(".") ?? ""} ${zod[0].message}`.trim();
  return x?.response?.data?.message || x?.message || fallback;
}

export function useFetch<T = any>(url: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!url) { setLoading(false); return; }
    let on = true;
    setLoading(true); setError(null);
    api.get(url).then((r) => on && setData(r.data.data ?? r.data)).catch((e) => on && setError(errMsg(e))).finally(() => on && setLoading(false));
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, n, ...deps]);
  return { data, loading, error, reload: () => setN((x) => x + 1), setData };
}

/** Exécute une action API avec retour utilisateur. */
export function useAction() {
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async <R = any,>(fn: () => Promise<{ data: any }>, okMsg?: string): Promise<R | null> => {
    setBusy(true);
    try {
      const r = await fn();
      if (okMsg) push("success", okMsg);
      return (r.data?.data ?? r.data ?? true) as R;
    } catch (e) {
      push("error", errMsg(e));
      return null;
    } finally {
      setBusy(false);
    }
  }, [push]);
  return { run, busy };
}

/* ───────── Mise en page ───────── */
export function PageHeader({ title, sub, actions, back }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-azur-700 hover:underline"><i className="ri-arrow-left-line" aria-hidden />{back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0"><h1 className="font-manrope text-2xl font-extrabold tracking-tight text-encre-900 sm:text-[28px]">{title}</h1>{sub && <p className="mt-1 max-w-3xl text-sm text-encre-500">{sub}</p>}</div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ title, actions, children, className = "", pad = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-trait bg-white shadow-n1 ${className}`}>
      {(title || actions) && <header className="flex items-center justify-between gap-3 border-b border-trait px-5 py-3.5"><h2 className="font-manrope text-[15px] font-extrabold text-encre-900">{title}</h2>{actions}</header>}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

type Tone = "azur" | "vert" | "ambre" | "rouge" | "gris" | "nuit" | "violet";
const tones: Record<Tone, string> = {
  azur: "bg-azur-50 text-azur-800 ring-azur-200", vert: "bg-emerald-50 text-emerald-800 ring-emerald-200", ambre: "bg-amber-50 text-amber-800 ring-amber-200",
  rouge: "bg-red-50 text-red-800 ring-red-200", gris: "bg-slate-100 text-slate-700 ring-slate-200", nuit: "bg-nuit-900 text-white ring-nuit-900", violet: "bg-violet-50 text-violet-800 ring-violet-200",
};
export function Pill({ tone = "gris", children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}{children}</span>;
}

/** Libellés et teintes des statuts métier. */
export const STATUS: Record<string, { fr: string; en: string; tone: Tone }> = {
  active: { fr: "Actif", en: "Active", tone: "vert" }, paused: { fr: "En pause", en: "Paused", tone: "ambre" }, completed: { fr: "Terminé", en: "Completed", tone: "azur" }, cancelled: { fr: "Annulé", en: "Cancelled", tone: "gris" }, inactive: { fr: "Inactif", en: "Inactive", tone: "gris" },
  draft: { fr: "Brouillon", en: "Draft", tone: "gris" }, sent: { fr: "Envoyée", en: "Sent", tone: "azur" }, paid: { fr: "Payée", en: "Paid", tone: "vert" }, overdue: { fr: "En retard", en: "Overdue", tone: "rouge" },
  open: { fr: "Ouvert", en: "Open", tone: "azur" }, in_progress: { fr: "En cours", en: "In progress", tone: "ambre" }, resolved: { fr: "Résolu", en: "Resolved", tone: "vert" }, closed: { fr: "Fermé", en: "Closed", tone: "gris" },
  new: { fr: "Nouveau", en: "New", tone: "azur" }, contacted: { fr: "Contacté", en: "Contacted", tone: "violet" }, proposal: { fr: "Proposition", en: "Proposal", tone: "ambre" }, won: { fr: "Gagné", en: "Won", tone: "vert" }, lost: { fr: "Perdu", en: "Lost", tone: "rouge" },
  low: { fr: "Basse", en: "Low", tone: "gris" }, medium: { fr: "Moyenne", en: "Medium", tone: "azur" }, high: { fr: "Haute", en: "High", tone: "ambre" }, urgent: { fr: "Urgente", en: "Urgent", tone: "rouge" },
  kickoff: { fr: "Lancement", en: "Kickoff", tone: "gris" }, design: { fr: "Design", en: "Design", tone: "violet" }, development: { fr: "Développement", en: "Development", tone: "azur" }, testing: { fr: "Recette", en: "Testing", tone: "ambre" }, launch: { fr: "Mise en ligne", en: "Launch", tone: "vert" },
  pending: { fr: "En attente", en: "Pending", tone: "ambre" }, approved: { fr: "Approuvé", en: "Approved", tone: "vert" }, rejected: { fr: "Refusé", en: "Rejected", tone: "rouge" },
  backlog: { fr: "Backlog", en: "Backlog", tone: "gris" }, todo: { fr: "À faire", en: "To do", tone: "azur" }, review: { fr: "En revue", en: "In review", tone: "violet" }, done: { fr: "Terminé", en: "Done", tone: "vert" },
  up: { fr: "Opérationnel", en: "Operational", tone: "vert" }, degraded: { fr: "Dégradé", en: "Degraded", tone: "ambre" }, down: { fr: "Hors service", en: "Down", tone: "rouge" }, unknown: { fr: "Inconnu", en: "Unknown", tone: "gris" },
  success: { fr: "Réussi", en: "Succeeded", tone: "vert" }, failed: { fr: "Échec", en: "Failed", tone: "rouge" }, rolled_back: { fr: "Annulé (rollback)", en: "Rolled back", tone: "ambre" },
  investigating: { fr: "Investigation", en: "Investigating", tone: "rouge" }, identified: { fr: "Identifié", en: "Identified", tone: "ambre" }, monitoring: { fr: "Surveillance", en: "Monitoring", tone: "azur" },
  minor: { fr: "Mineur", en: "Minor", tone: "gris" }, major: { fr: "Majeur", en: "Major", tone: "ambre" }, critical: { fr: "Critique", en: "Critical", tone: "rouge" },
  trialing: { fr: "Essai", en: "Trial", tone: "violet" }, past_due: { fr: "Impayé", en: "Past due", tone: "rouge" },
  present: { fr: "Présent", en: "Present", tone: "vert" }, absent: { fr: "Absent", en: "Absent", tone: "gris" }, leave: { fr: "En congé", en: "On leave", tone: "violet" },
  annual: { fr: "Congé annuel", en: "Annual leave", tone: "azur" }, sick: { fr: "Maladie", en: "Sick leave", tone: "ambre" }, unpaid: { fr: "Sans solde", en: "Unpaid", tone: "gris" }, other: { fr: "Autre", en: "Other", tone: "gris" },
  meeting: { fr: "Réunion", en: "Meeting", tone: "azur" }, deadline: { fr: "Échéance", en: "Deadline", tone: "rouge" }, release: { fr: "Livraison", en: "Release", tone: "vert" },
  annonce: { fr: "Annonce", en: "Announcement", tone: "violet" }, procedure: { fr: "Procédure", en: "Procedure", tone: "azur" }, runbook: { fr: "Runbook", en: "Runbook", tone: "ambre" }, produit: { fr: "Produit", en: "Product", tone: "vert" }, rh: { fr: "RH", en: "HR", tone: "gris" },
  admin: { fr: "Administrateur", en: "Administrator", tone: "nuit" }, staff: { fr: "Équipe", en: "Staff", tone: "azur" }, client: { fr: "Client", en: "Client", tone: "gris" },
};
export function StatusPill({ value }: { value?: string | null }) {
  const { lang } = useSite();
  if (!value) return <span className="text-encre-300">—</span>;
  const s = STATUS[value];
  return <Pill tone={s?.tone ?? "gris"} dot>{s ? s[lang] : value}</Pill>;
}

export function Stat({ label, value, icon, hint, tone = "azur" }: { label: string; value: ReactNode; icon?: string; hint?: ReactNode; tone?: Tone }) {
  const bg: Record<string, string> = { azur: "bg-azur-50 text-azur-700", vert: "bg-emerald-50 text-emerald-700", ambre: "bg-amber-50 text-amber-700", rouge: "bg-red-50 text-red-700", gris: "bg-slate-100 text-slate-600", nuit: "bg-nuit-900 text-white", violet: "bg-violet-50 text-violet-700" };
  return (
    <div className="rounded-2xl border border-trait bg-white p-5 shadow-n1">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-encre-500">{label}</p><p className="mt-2 break-words font-manrope text-xl font-extrabold leading-tight text-encre-900 xl:text-2xl">{value}</p></div>
        {icon && <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg[tone]}`}><i className={`${icon} text-xl`} aria-hidden /></span>}
      </div>
      {hint && <p className="mt-2 text-xs text-encre-500">{hint}</p>}
    </div>
  );
}

export function Avatar({ name, src, size = 32 }: { name?: string | null; src?: string | null; size?: number }) {
  const [bad, setBad] = useState(false);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src && !bad) return <img src={src} alt="" onError={() => setBad(true)} style={style} className="shrink-0 rounded-full object-cover" />;
  return <span style={style} className="inline-flex shrink-0 items-center justify-center rounded-full bg-azur-100 font-bold text-azur-800" aria-hidden>{initials(name)}</span>;
}

export function Progress({ value, tone = "azur" }: { value: number; tone?: "azur" | "vert" | "ambre" | "rouge" }) {
  const c = { azur: "bg-azur-600", vert: "bg-emerald-500", ambre: "bg-amber-500", rouge: "bg-red-500" }[tone];
  const v = Math.max(0, Math.min(100, value || 0));
  return <div className="h-2 w-full overflow-hidden rounded-full bg-azur-100" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}><div className={`h-full rounded-full ${c}`} style={{ width: `${v}%` }} /></div>;
}

export function Spinner({ label }: { label?: string }) {
  return <div role="status" className="flex items-center justify-center gap-3 py-16 text-encre-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-azur-600 border-t-transparent" />{label && <span className="text-sm">{label}</span>}</div>;
}

export function Empty({ icon = "ri-inbox-line", title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center px-6 py-14 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-azur-50 text-azur-600"><i className={`${icon} text-2xl`} aria-hidden /></span><p className="mt-4 font-manrope text-lg font-extrabold text-encre-900">{title}</p>{text && <p className="mt-1 max-w-md text-sm text-encre-500">{text}</p>}{action && <div className="mt-5">{action}</div>}</div>;
}

export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  const { t } = useT();
  return <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{message}</span>{retry && <button onClick={retry} className="font-semibold underline">{t("Réessayer", "Retry")}</button>}</div>;
}

/** Affiche chargement, erreur ou contenu. */
export function Async<T>({ state, children }: { state: { data: T | null; loading: boolean; error: string | null; reload: () => void }; children: (d: T) => ReactNode }) {
  if (state.loading && !state.data) return <Spinner />;
  if (state.error && !state.data) return <ErrorBox message={state.error} retry={state.reload} />;
  if (!state.data) return null;
  return <>{children(state.data)}</>;
}

/* ───────── Boutons du back-office ───────── */
type BV = "primary" | "secondary" | "danger" | "ghost";
export function Button({ variant = "primary", size = "md", icon, children, className = "", ...rest }: { variant?: BV; size?: "sm" | "md"; icon?: string; children?: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const v: Record<BV, string> = {
    primary: "bg-azur-600 text-white hover:bg-azur-700 shadow-n1", secondary: "border border-trait-fort bg-white text-encre-900 hover:border-azur-600 hover:text-azur-700",
    danger: "bg-red-600 text-white hover:bg-red-700", ghost: "text-encre-700 hover:bg-azur-50 hover:text-azur-700",
  };
  const s = size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm";
  return <button type="button" {...rest} className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azur-600 disabled:pointer-events-none disabled:opacity-50 ${v[variant]} ${s} ${className}`}>{icon && <i className={`${icon} text-base`} aria-hidden />}{children}</button>;
}

export function IconButton({ icon, label, onClick, tone }: { icon: string; label: string; onClick?: () => void; tone?: "danger" }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className={`flex h-8 w-8 items-center justify-center rounded-lg text-encre-500 hover:bg-azur-50 ${tone === "danger" ? "hover:text-red-600" : "hover:text-azur-700"}`}><i className={`${icon} text-lg`} aria-hidden /></button>;
}

/* ───────── Formulaires ───────── */
export const inputCls = "mt-1.5 w-full rounded-lg border border-trait-fort bg-white px-3 py-2.5 text-sm text-encre-900 placeholder:text-encre-300 focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/20 disabled:bg-brume";

export interface FieldDef {
  name: string; label: string; type?: "text" | "email" | "number" | "date" | "datetime-local" | "textarea" | "select" | "checkbox" | "url" | "password" | "tags" | "multiselect";
  options?: { value: string; label: string }[]; required?: boolean; placeholder?: string; span?: 1 | 2; hint?: string; min?: number; max?: number; rows?: number;
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t } = useT();
  return (
    <label className="relative block"><span className="sr-only">{t("Rechercher", "Search")}</span>
      <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-encre-300" aria-hidden />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? t("Rechercher…", "Search…")} className="h-10 w-full min-w-[200px] rounded-lg border border-trait-fort bg-white pl-9 pr-3 text-sm focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/20" />
    </label>
  );
}

export function SelectBox({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; label: string }) {
  return <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-trait-fort bg-white px-3 text-sm text-encre-900 focus:border-azur-600 focus:outline-none">{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
}

export function Segmented<V extends string>({ value, onChange, options }: { value: V; onChange: (v: any) => void; options: { value: V; label: ReactNode }[] }) {
  return <div role="group" className="inline-flex rounded-lg border border-trait-fort bg-white p-0.5">{options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${value === o.value ? "bg-azur-600 text-white" : "text-encre-700 hover:text-azur-700"}`}>{o.label}</button>)}</div>;
}

export function Tabs<V extends string>({ value, onChange, tabs }: { value: V; onChange: (v: any) => void; tabs: { value: V; label: ReactNode; count?: number }[] }) {
  return (
    <div role="tablist" className="mb-5 flex gap-1 overflow-x-auto border-b border-trait">
      {tabs.map((tb) => (
        <button key={tb.value} role="tab" aria-selected={value === tb.value} onClick={() => onChange(tb.value)} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold ${value === tb.value ? "border-azur-600 text-azur-700" : "border-transparent text-encre-500 hover:text-encre-900"}`}>
          {tb.label}{tb.count != null && <span className="ml-2 rounded-full bg-azur-50 px-2 py-0.5 text-xs text-azur-800">{tb.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ───────── Fenêtres ───────── */
function useEscape(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);
}

export function Modal({ open, onClose, title, children, footer, size = "md" }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; size?: "sm" | "md" | "lg" | "xl" }) {
  useEscape(open ? onClose : () => {});
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) ref.current?.focus(); }, [open]);
  if (!open) return null;
  const w = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" }[size];
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-nuit-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" className={`flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-n3 outline-none sm:rounded-2xl ${w}`}>
        <header className="flex items-center justify-between gap-4 border-b border-trait px-6 py-4"><h2 className="font-manrope text-lg font-extrabold text-encre-900">{title}</h2><IconButton icon="ri-close-line" label="Fermer" onClick={onClose} /></header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-trait bg-brume/60 px-6 py-3.5">{footer}</footer>}
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, title, children, footer, width = "max-w-xl" }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; width?: string }) {
  useEscape(open ? onClose : () => {});
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-nuit-900/40 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" className={`flex h-full w-full ${width} flex-col bg-white shadow-n3`}>
        <header className="flex items-center justify-between gap-4 border-b border-trait px-6 py-4"><h2 className="min-w-0 truncate font-manrope text-lg font-extrabold text-encre-900">{title}</h2><IconButton icon="ri-close-line" label="Fermer" onClick={onClose} /></header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-trait bg-brume/60 px-6 py-3.5">{footer}</footer>}
      </aside>
    </div>
  );
}

export function useConfirm() {
  const { t } = useT();
  const [state, setState] = useState<{ msg: string; resolve: (v: boolean) => void; danger?: boolean } | null>(null);
  const confirm = useCallback((msg: string, danger = true) => new Promise<boolean>((resolve) => setState({ msg, resolve, danger })), []);
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  const node = (
    <Modal open={!!state} onClose={() => close(false)} title={t("Confirmation", "Confirmation")} size="sm"
      footer={<><Button variant="secondary" onClick={() => close(false)}>{t("Annuler", "Cancel")}</Button><Button variant={state?.danger ? "danger" : "primary"} onClick={() => close(true)}>{t("Confirmer", "Confirm")}</Button></>}>
      <p className="text-encre-700">{state?.msg}</p>
    </Modal>
  );
  return { confirm, node };
}

/** Formulaire piloté par une configuration, dans une fenêtre. */
export function FormModal({ open, onClose, title, fields, initial, onSubmit, submitLabel, size = "md" }: {
  open: boolean; onClose: () => void; title: ReactNode; fields: FieldDef[]; initial?: Record<string, any>;
  onSubmit: (values: Record<string, any>) => Promise<boolean | void>; submitLabel?: string; size?: "sm" | "md" | "lg";
}) {
  const { t } = useT();
  const [v, setV] = useState<Record<string, any>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    const base: Record<string, any> = {};
    for (const f of fields) base[f.name] = initial?.[f.name] ?? (f.type === "checkbox" ? false : f.type === "tags" || f.type === "multiselect" ? [] : "");
    setV(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { const r = await onSubmit(v); if (r !== false) onClose(); } finally { setBusy(false); }
  };
  const set = (k: string, val: any) => setV((x) => ({ ...x, [k]: val }));
  return (
    <Modal open={open} onClose={onClose} title={title} size={size}
      footer={<><Button variant="secondary" onClick={onClose}>{t("Annuler", "Cancel")}</Button><Button type="submit" form="form-modal" disabled={busy}>{busy ? "…" : submitLabel ?? t("Enregistrer", "Save")}</Button></>}>
      <form id="form-modal" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={f.span === 2 || f.type === "textarea" || f.type === "tags" || f.type === "multiselect" ? "sm:col-span-2" : ""}>
            {f.type === "checkbox" ? (
              <label className="flex items-center gap-2.5 pt-6 text-sm font-semibold text-encre-900"><input type="checkbox" className="h-4 w-4 accent-azur-600" checked={!!v[f.name]} onChange={(e) => set(f.name, e.target.checked)} />{f.label}</label>
            ) : f.type === "multiselect" ? (
              <fieldset><legend className="text-sm font-semibold text-encre-900">{f.label}</legend>
                <div className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto">{f.options?.map((o) => { const on = (v[f.name] ?? []).includes(o.value); return <button type="button" key={o.value} aria-pressed={on} onClick={() => set(f.name, on ? v[f.name].filter((x: string) => x !== o.value) : [...(v[f.name] ?? []), o.value])} className={`rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-azur-600 bg-azur-600 text-white" : "border-trait-fort text-encre-700 hover:border-azur-600"}`}>{o.label}</button>; })}</div></fieldset>
            ) : (
              <label className="block text-sm font-semibold text-encre-900">{f.label}{f.required && <span className="text-red-600"> *</span>}
                {f.type === "textarea" ? <textarea className={inputCls} rows={f.rows ?? 4} required={f.required} placeholder={f.placeholder} value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} />
                  : f.type === "select" ? <select className={inputCls} required={f.required} value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)}>{!f.required && <option value="">—</option>}{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                  : f.type === "tags" ? <input className={inputCls} placeholder={f.placeholder ?? t("Séparés par des virgules", "Comma separated")} value={Array.isArray(v[f.name]) ? v[f.name].join(", ") : v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value.split(",").map((s) => s.trimStart()))} onBlur={() => set(f.name, (v[f.name] ?? []).map((s: string) => s.trim()).filter(Boolean))} />
                  : <input className={inputCls} type={f.type ?? "text"} required={f.required} min={f.min} max={f.max} placeholder={f.placeholder} value={v[f.name] ?? ""} onChange={(e) => set(f.name, f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} />}
                {f.hint && <span className="mt-1 block text-xs font-normal text-encre-500">{f.hint}</span>}
              </label>
            )}
          </div>
        ))}
      </form>
    </Modal>
  );
}

/* ───────── Tableau ───────── */
export interface Column<R> { key: string; header: ReactNode; render?: (r: R) => ReactNode; sort?: (r: R) => string | number; className?: string; align?: "right" }

export function DataTable<R extends Record<string, any>>({ rows, columns, onRowClick, empty, pageSize = 12, dense }: { rows: R[]; columns: Column<R>[]; onRowClick?: (r: R) => void; empty?: ReactNode; pageSize?: number; dense?: boolean }) {
  const { t } = useT();
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [rows.length]);
  const sorted = useMemo(() => {
    const c = columns.find((x) => x.key === sort?.key);
    if (!sort || !c?.sort) return rows;
    return [...rows].sort((a, b) => { const x = c.sort!(a), y = c.sort!(b); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  }, [rows, sort, columns]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const view = sorted.slice(page * pageSize, page * pageSize + pageSize);
  if (!rows.length) return <>{empty ?? <Empty title={t("Aucun résultat", "No results")} />}</>;
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-trait bg-brume/70 text-xs uppercase tracking-wide text-encre-500">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`px-4 py-3 font-semibold ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                {c.sort ? <button className="inline-flex items-center gap-1 hover:text-azur-700" onClick={() => setSort(sort?.key === c.key ? { key: c.key, dir: sort.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 })}>{c.header}<i className={`ri-arrow-up-down-line text-[11px] ${sort?.key === c.key ? "text-azur-600" : "text-encre-300"}`} aria-hidden /></button> : c.header}
              </th>
            ))}</tr></thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={r.id ?? i} onClick={onRowClick ? () => onRowClick(r) : undefined} className={`border-b border-trait last:border-0 ${onRowClick ? "cursor-pointer hover:bg-azur-50/60" : ""}`}>
                {columns.map((c) => <td key={c.key} className={`${dense ? "px-4 py-2" : "px-4 py-3"} align-middle text-encre-700 ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`}>{c.render ? c.render(r) : (r as any)[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between border-t border-trait px-4 py-3 text-sm text-encre-500">
          <span>{page * pageSize + 1}–{Math.min(sorted.length, (page + 1) * pageSize)} / {sorted.length}</span>
          <div className="flex gap-1"><IconButton icon="ri-arrow-left-s-line" label={t("Précédent", "Previous")} onClick={() => setPage(Math.max(0, page - 1))} /><span className="px-2 py-1 font-semibold text-encre-900">{page + 1} / {pages}</span><IconButton icon="ri-arrow-right-s-line" label={t("Suivant", "Next")} onClick={() => setPage(Math.min(pages - 1, page + 1))} /></div>
        </div>
      )}
    </div>
  );
}

/** Définition clé/valeur compacte. */
export function Dl({ items }: { items: [ReactNode, ReactNode][] }) {
  return <dl className="divide-y divide-trait text-sm">{items.map(([k, v], i) => <div key={i} className="flex justify-between gap-4 py-2.5"><dt className="text-encre-500">{k}</dt><dd className="text-right font-semibold text-encre-900">{v ?? "—"}</dd></div>)}</dl>;
}

export function exportCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = `${name}.csv`; a.click(); URL.revokeObjectURL(url);
}
