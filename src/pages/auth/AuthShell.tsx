import { ReactNode, useEffect } from "react";
import { Link } from "react-router-dom";
import { SiteLangProvider, useSite } from "@/site/lang";
import { LOGO, img } from "@/site/content";

export const authInput = "mt-1.5 w-full rounded-lg border border-trait-fort bg-white px-3.5 py-3 text-sm text-encre-900 placeholder:text-encre-300 focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/30";
export const authBtn = "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-azur-600 px-4 py-3 text-sm font-bold text-white shadow-n1 transition-colors hover:bg-azur-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azur-600 disabled:cursor-not-allowed disabled:opacity-60";

function Inner({ title, subtitle, points, children }: { title: string; subtitle?: string; points?: string[]; children: ReactNode }) {
  const { lang, setLang } = useSite();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add("site-public");
    const guard = new MutationObserver(() => { if (root.classList.contains("dark") || root.classList.contains("light")) root.classList.remove("dark", "light"); });
    guard.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => { guard.disconnect(); root.classList.remove("site-public"); };
  }, []);
  return (
    <div className="grid min-h-screen bg-white font-manrope lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-nuit-900 lg:block">
        <img src={img("circuit", false)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-nuit-900 via-nuit-900/70 to-nuit-900/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="inline-flex items-center gap-3"><img src={LOGO} alt="" className="h-10 w-auto rounded" /><span className="text-lg font-extrabold">SCHEMACKOZO</span></Link>
          <div>
            <p className="max-w-md text-3xl font-extrabold leading-tight">{lang === "fr" ? "Votre espace pour piloter vos projets, votre support et votre facturation." : "Your space to steer projects, support and billing."}</p>
            {points && <ul className="mt-6 space-y-3 text-white/85">{points.map((p) => <li key={p} className="flex items-center gap-3"><i className="ri-checkbox-circle-fill text-sky-300" aria-hidden />{p}</li>)}</ul>}
          </div>
        </div>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 lg:invisible"><img src={LOGO} alt="SCHEMACKOZO" className="h-9 w-auto" /></Link>
          <div role="group" aria-label="Langue" className="flex gap-1 text-sm font-bold">
            {(["fr", "en"] as const).map((l) => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`rounded px-2 py-1 uppercase ${lang === l ? "bg-azur-50 text-azur-700" : "text-encre-500 hover:text-azur-700"}`}>{l}</button>)}
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold text-encre-900">{title}</h1>
          {subtitle && <p className="mt-2 text-encre-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-center text-xs text-encre-500"><Link to="/" className="hover:text-azur-700">← {lang === "fr" ? "Retour au site" : "Back to the site"}</Link></p>
      </main>
    </div>
  );
}

export default function AuthShell(props: { title: { fr: string; en: string }; subtitle?: { fr: string; en: string }; points?: { fr: string[]; en: string[] }; children: ReactNode }) {
  return <SiteLangProvider><Bridge {...props} /></SiteLangProvider>;
}
function Bridge({ title, subtitle, points, children }: { title: { fr: string; en: string }; subtitle?: { fr: string; en: string }; points?: { fr: string[]; en: string[] }; children: ReactNode }) {
  const { lang } = useSite();
  return <Inner title={title[lang]} subtitle={subtitle?.[lang]} points={points?.[lang]}>{children}</Inner>;
}

export function Alert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const c = tone === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800";
  return <div role={tone === "error" ? "alert" : "status"} className={`mb-5 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${c}`}><i className={`${tone === "error" ? "ri-error-warning-line" : "ri-check-circle-line"} mt-0.5`} aria-hidden /><span>{children}</span></div>;
}
export { useSite };
