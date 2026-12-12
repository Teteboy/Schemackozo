import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { SiteLangProvider, useSite, type Bi } from "@/site/lang";
import { LOGO } from "@/site/content";
import { Avatar, Pill, STATUS, ToastProvider, useT } from "./kit";

export interface NavItem { to: string; label: Bi; icon: string; end?: boolean; roles?: ("admin" | "staff" | "client")[]; keywords?: string }
export interface NavSection { title?: Bi; items: NavItem[] }
export interface ShellConfig {
  product: string; subtitle: Bi; sections: NavSection[]; theme: "light" | "dark"; home: string;
  quick?: { label: Bi; icon: string; to: string; roles?: ("admin" | "staff" | "client")[] }[];
}

interface Notif { id: string; type: string; title: string; message: string; read: boolean; created_at: string; entity_type?: string | null; entity_id?: string | null }

function notifLink(n: Notif, role: string): string | null {
  switch (n.entity_type) {
    case "task": return "/os/taches";
    case "channel": return "/os/messages";
    case "leave": return role === "admin" ? "/os/conges" : "/os/conges";
    case "expense": return "/os/finance";
    case "invoice": return role === "client" ? "/dashboard/billing" : "/admin/invoices";
    case "project": return role === "client" ? `/dashboard/projects/${n.entity_id}` : `/admin/projects/${n.entity_id}`;
    case "ticket": return role === "client" ? `/dashboard/tickets/${n.entity_id}` : `/admin/tickets/${n.entity_id}`;
    default: return null;
  }
}

function Bell({ role }: { role: string }) {
  const { t } = useT();
  const { ago } = { ago: (d: string) => new Date(d).toLocaleString() };
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const load = useCallback(() => api.get("/notifications").then((r) => setItems(r.data.data)).catch(() => {}), []);
  useEffect(() => { load(); const i = setInterval(() => { if (!document.hidden) load(); }, 120000); return () => clearInterval(i); }, [load]);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const unread = items.filter((i) => !i.read).length;
  const readAll = async () => { await api.patch("/notifications/read-all").catch(() => {}); load(); };
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-label={t("Notifications", "Notifications")} aria-expanded={open} className="relative flex h-10 w-10 items-center justify-center rounded-lg text-encre-700 hover:bg-azur-50">
        <i className="ri-notification-3-line text-xl" aria-hidden />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-trait bg-white shadow-n3">
          <div className="flex items-center justify-between border-b border-trait px-4 py-3"><p className="font-manrope font-extrabold text-encre-900">{t("Notifications", "Notifications")}</p>{unread > 0 && <button onClick={readAll} className="text-xs font-semibold text-azur-700 hover:underline">{t("Tout marquer lu", "Mark all read")}</button>}</div>
          <ul className="max-h-[60vh] divide-y divide-trait overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-10 text-center text-sm text-encre-500">{t("Rien de nouveau.", "Nothing new.")}</li>}
            {items.slice(0, 12).map((n) => (
              <li key={n.id}><button className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-azur-50 ${n.read ? "" : "bg-azur-50/50"}`} onClick={async () => { if (!n.read) await api.patch(`/notifications/${n.id}/read`).catch(() => {}); load(); const l = notifLink(n, role); if (l) { setOpen(false); nav(l); } }}>
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-azur-600"}`} />
                <span className="min-w-0"><span className="block text-sm font-semibold text-encre-900">{n.title}</span><span className="block truncate text-sm text-encre-500">{n.message}</span><span className="text-xs text-encre-300">{ago(n.created_at)}</span></span>
              </button></li>
            ))}
          </ul>
          <Link to={role === "client" ? "/dashboard/notifications" : "/admin/notifications"} onClick={() => setOpen(false)} className="block border-t border-trait px-4 py-3 text-center text-sm font-semibold text-azur-700 hover:bg-azur-50">{t("Voir tout", "View all")}</Link>
        </div>
      )}
    </div>
  );
}

function Palette({ items, onClose }: { items: { label: string; to: string; icon: string; group: string }[]; onClose: () => void }) {
  const { t } = useT();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const list = items.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  useEffect(() => setIdx(0), [q]);
  const go = (to: string) => { onClose(); nav(to); };
  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center bg-nuit-900/50 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={t("Recherche rapide", "Quick search")} className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-n3">
        <div className="flex items-center gap-3 border-b border-trait px-4"><i className="ri-search-line text-encre-300" aria-hidden />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Aller à une page ou une action…", "Go to a page or action…")} className="h-14 flex-1 bg-transparent text-[15px] outline-none"
            onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(list.length - 1, i + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); } if (e.key === "Enter" && list[idx]) go(list[idx].to); }} /><kbd className="rounded border border-trait px-1.5 text-xs text-encre-500">Esc</kbd></div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {list.length === 0 && <li className="px-4 py-8 text-center text-sm text-encre-500">{t("Aucun résultat", "No results")}</li>}
          {list.map((i, k) => <li key={i.to + i.label} role="option" aria-selected={k === idx}><button onMouseEnter={() => setIdx(k)} onClick={() => go(i.to)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${k === idx ? "bg-azur-50 text-azur-800" : "text-encre-700"}`}><i className={`${i.icon} text-lg`} aria-hidden /><span className="flex-1 font-semibold">{i.label}</span><span className="text-xs text-encre-300">{i.group}</span></button></li>)}
        </ul>
      </div>
    </div>
  );
}

function Shell({ cfg }: { cfg: ShellConfig }) {
  const { user, logout } = useAuth();
  const { lang, setLang, tr } = useSite();
  const { t } = useT();
  const loc = useLocation();
  const nav = useNavigate();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const role = user?.role ?? "client";

  useEffect(() => { setMobile(false); setMenu(false); }, [loc.pathname]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); } };
    document.addEventListener("keydown", h);
    const c = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", c);
    return () => { document.removeEventListener("keydown", h); document.removeEventListener("mousedown", c); };
  }, []);

  // Le tableau de bord reste clair quel que soit le thème de l'ancienne application.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add("site-public");
    const guard = new MutationObserver(() => { if (root.classList.contains("dark") || root.classList.contains("light")) root.classList.remove("dark", "light"); });
    guard.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => { guard.disconnect(); root.classList.remove("site-public"); };
  }, []);

  const sections = useMemo(() => cfg.sections.map((s) => ({ ...s, items: s.items.filter((i) => !i.roles || i.roles.includes(role)) })).filter((s) => s.items.length), [cfg, role]);
  const paletteItems = useMemo(() => [
    ...sections.flatMap((s) => s.items.map((i) => ({ label: tr(i.label), to: i.to, icon: i.icon, group: cfg.product }))),
    ...(cfg.quick ?? []).filter((q) => !q.roles || q.roles.includes(role)).map((q) => ({ label: tr(q.label), to: q.to, icon: q.icon, group: t("Action", "Action") })),
    ...(role !== "client" ? [{ label: "Tableau d'administration", to: "/admin", icon: "ri-dashboard-3-line", group: "Admin" }, { label: "SCHEMACKOZO OS", to: "/os", icon: "ri-apps-2-line", group: "OS" }] : []),
    { label: t("Site public", "Public site"), to: "/", icon: "ri-global-line", group: "Site" },
  ], [sections, cfg, role, tr, t]);

  const dark = cfg.theme === "dark";
  const side = dark ? "bg-nuit-900 text-slate-300" : "bg-white text-encre-700 border-r border-trait";
  const linkBase = "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors";
  const linkCls = ({ isActive }: { isActive: boolean }) => dark
    ? `${linkBase} ${isActive ? "bg-azur-600 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`
    : `${linkBase} ${isActive ? "bg-azur-50 text-azur-800" : "text-encre-700 hover:bg-brume hover:text-encre-900"}`;

  const Sidebar = (
    <div className={`flex h-full flex-col ${side}`}>
      <Link to={cfg.home} className={`flex h-16 shrink-0 items-center gap-3 px-5 ${dark ? "border-b border-white/10" : "border-b border-trait"}`}>
        <img src={LOGO} alt="" className="h-8 w-8 rounded-md bg-white object-contain p-0.5" />
        <span className="leading-tight"><span className={`block font-manrope text-[15px] font-extrabold ${dark ? "text-white" : "text-encre-900"}`}>{cfg.product}</span><span className={`block text-[11px] ${dark ? "text-slate-400" : "text-encre-500"}`}>{tr(cfg.subtitle)}</span></span>
      </Link>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label={cfg.product}>
        {sections.map((s, i) => (
          <div key={i}>
            {s.title && <p className={`mb-1.5 px-3 font-mono text-[11px] uppercase tracking-widest ${dark ? "text-slate-500" : "text-encre-300"}`}>{tr(s.title)}</p>}
            <ul className="space-y-0.5">{s.items.map((it) => <li key={it.to}><NavLink to={it.to} end={it.end} className={linkCls}><i className={`${it.icon} text-lg`} aria-hidden />{tr(it.label)}</NavLink></li>)}</ul>
          </div>
        ))}
      </nav>
      {role !== "client" && (
        <div className={`space-y-0.5 px-3 pb-3 pt-2 ${dark ? "border-t border-white/10" : "border-t border-trait"}`}>
          <p className={`mb-1 px-3 font-mono text-[11px] uppercase tracking-widest ${dark ? "text-slate-500" : "text-encre-300"}`}>{t("Espaces", "Spaces")}</p>
          {[["/admin", "ri-shield-user-line", t("Administration", "Administration")], ["/os", "ri-apps-2-line", "SCHEMACKOZO OS"], ["/dashboard", "ri-user-line", t("Espace client", "Client portal")]].map(([to, ic, l]) => (
            <Link key={to} to={to} className={`${linkBase} ${loc.pathname.startsWith(to) ? "hidden" : dark ? "text-slate-400 hover:bg-white/10 hover:text-white" : "text-encre-500 hover:bg-brume"}`}><i className={`${ic} text-lg`} aria-hidden />{l}</Link>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-brume text-encre-700">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-azur-600 focus:px-4 focus:py-2 focus:text-white">{t("Aller au contenu", "Skip to content")}</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{Sidebar}</aside>
      {mobile && <div className="fixed inset-0 z-[80] lg:hidden"><div className="absolute inset-0 bg-nuit-900/50" onClick={() => setMobile(false)} /><div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{Sidebar}</div></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-trait bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-azur-50 lg:hidden" onClick={() => setMobile(true)} aria-label={t("Ouvrir le menu", "Open menu")}><i className="ri-menu-line text-xl" aria-hidden /></button>
          <button onClick={() => setPalette(true)} className="hidden h-10 max-w-md flex-1 items-center gap-3 rounded-lg border border-trait-fort bg-brume px-3 text-sm text-encre-500 hover:border-azur-600 sm:flex">
            <i className="ri-search-line" aria-hidden /><span className="flex-1 text-left">{t("Rechercher une page ou une action…", "Search a page or action…")}</span><kbd className="rounded border border-trait-fort bg-white px-1.5 text-xs">Ctrl K</kbd>
          </button>
          <button onClick={() => setPalette(true)} className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-azur-50 sm:hidden" aria-label={t("Rechercher", "Search")}><i className="ri-search-line text-xl" aria-hidden /></button>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => setLang(lang === "fr" ? "en" : "fr")} className="h-10 rounded-lg px-3 font-mono text-xs font-bold text-encre-700 hover:bg-azur-50" aria-label={t("Changer de langue", "Switch language")}>{lang === "fr" ? "FR · en" : "fr · EN"}</button>
            <Bell role={role} />
            <div className="relative ml-1" ref={menuRef}>
              <button onClick={() => setMenu(!menu)} aria-expanded={menu} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-azur-50">
                <Avatar name={user?.name} src={user?.avatarUrl} size={34} />
                <span className="hidden text-left leading-tight md:block"><span className="block max-w-[140px] truncate text-sm font-semibold text-encre-900">{user?.name}</span><span className="block text-xs text-encre-500">{STATUS[role]?.[lang]}</span></span>
                <i className="ri-arrow-down-s-line text-encre-500" aria-hidden />
              </button>
              {menu && (
                <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-trait bg-white shadow-n3">
                  <div className="border-b border-trait px-4 py-3"><p className="truncate font-semibold text-encre-900">{user?.name}</p><p className="truncate text-xs text-encre-500">{user?.email}</p><div className="mt-2"><Pill tone={role === "admin" ? "nuit" : "azur"}>{STATUS[role]?.[lang]}</Pill></div></div>
                  <div className="p-1.5 text-sm font-semibold">
                    <Link to={role === "client" ? "/dashboard/profile" : "/admin/profile"} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-azur-50"><i className="ri-user-settings-line text-lg" aria-hidden />{t("Mon profil", "My profile")}</Link>
                    <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-azur-50"><i className="ri-global-line text-lg" aria-hidden />{t("Site public", "Public site")}</Link>
                    <button onClick={() => { logout(); nav("/login"); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-red-700 hover:bg-red-50"><i className="ri-logout-box-r-line text-lg" aria-hidden />{t("Se déconnecter", "Sign out")}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="contenu" className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8"><Outlet /></main>
      </div>
      {palette && <Palette items={paletteItems} onClose={() => setPalette(false)} />}
    </div>
  );
}

export default function AppShell({ cfg }: { cfg: ShellConfig }) {
  return <SiteLangProvider><ToastProvider><Shell cfg={cfg} /></ToastProvider></SiteLangProvider>;
}
export type { ReactNode };
