import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container } from "../ui";
import { SECTORS, SERVICES, img } from "../content";
import { CATEGORIES, LEVELS, levelOf, type RiskCategory } from "../types";
import { useRisks } from "../useApi";
import RiskMatrix, { LevelBadge, LevelLegend } from "../RiskMatrix";
import PageHero from "./PageHero";

export default function RiskMap() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Cartographie des risques", en: "Risk map" }), tr({ fr: "Explorez 13 risques numériques par probabilité et impact, filtrez par secteur et par catégorie.", en: "Explore 13 digital risks by probability and impact, filter by sector and category." }));
  const [params, setParams] = useSearchParams();
  const sector = params.get("secteur") ?? "";
  const { data, loading, error, reload } = useRisks(sector || undefined);
  const [cats, setCats] = useState<RiskCategory[]>([]);
  const [mode, setMode] = useState<"initial" | "residuel">("initial");
  const [view, setView] = useState<"matrice" | "tableau">("matrice");
  const [sel, setSel] = useState<string | null>(null);

  const all = useMemo(() => data ?? [], [data]);
  const visible = useMemo(() => all.filter((r) => !cats.length || cats.includes(r.category)), [all, cats]);
  const picked = all.find((r) => r.id === sel) ?? null;
  const score = (r: (typeof all)[number]) => (mode === "initial" ? r.probability * r.impact : r.residualProbability * r.residualImpact);
  const sorted = [...visible].sort((a, b) => score(b) - score(a));
  const counts = LEVELS.map((l) => visible.filter((r) => levelOf(score(r)) === l.n).length);

  const toggleCat = (c: RiskCategory) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const setSector = (v: string) => { const p = new URLSearchParams(params); v ? p.set("secteur", v) : p.delete("secteur"); setParams(p, { replace: true }); setSel(null); };
  const svc = picked ? SERVICES.find((s) => s.slug === picked.service) : null;

  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Cartographie des risques", en: "Risk map" }) }]} eyebrow={tr({ fr: "Nouveau", en: "New" })} title={tr({ fr: "Cartographie des risques numériques", en: "Digital risk map" })} lead={tr({ fr: "Treize risques fréquents pour les organisations d'Afrique centrale, placés selon leur probabilité et leur impact. Évaluez ensuite votre propre exposition en quelques minutes.", en: "Thirteen common risks for Central African organizations, placed by probability and impact. Then assess your own exposure in a few minutes." })} image={{ src: img("network-earth"), alt: tr({ fr: "Réseau mondial de connexions lumineuses", en: "Global network of glowing connections" }) }}>
        <div className="flex flex-wrap gap-3"><Btn to="/cartographie/evaluation" size="lg" arrow>{tr({ fr: "Évaluer mon organisation", en: "Assess my organization" })}</Btn><Btn to="/cartographie/methodologie" size="lg" variant="secondary">{tr({ fr: "Méthodologie", en: "Methodology" })}</Btn></div>
      </PageHero>
      <section className="py-12"><Container>
        <div className="grid gap-4 rounded-2xl border border-trait bg-brume p-4 md:grid-cols-[1fr_auto_auto] md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-encre-500">{tr({ fr: "Catégories", en: "Categories" })}</p>
            <div className="mt-2 flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c.id} onClick={() => toggleCat(c.id)} aria-pressed={cats.includes(c.id)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${cats.includes(c.id) ? "border-azur-600 bg-azur-600 text-white" : "border-trait-fort bg-white text-encre-700 hover:border-azur-600"}`}><i className={c.icon} aria-hidden />{tr(c.label)}</button>)}</div>
          </div>
          <label className="text-sm font-semibold text-encre-900">{tr({ fr: "Secteur", en: "Sector" })}
            <select value={sector} onChange={(e) => setSector(e.target.value)} className="mt-1.5 block h-11 min-w-[200px] rounded-lg border border-trait-fort bg-white px-3 font-normal"><option value="">{tr({ fr: "Tous les secteurs", en: "All sectors" })}</option>{SECTORS.map((s) => <option key={s.id} value={s.id}>{tr(s.label)}</option>)}</select>
          </label>
          <div className="flex gap-2" role="group" aria-label={tr({ fr: "Niveau de risque", en: "Risk level" })}>
            {(["initial", "residuel"] as const).map((m) => <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`h-11 rounded-lg border px-4 text-sm font-semibold ${mode === m ? "border-azur-600 bg-azur-600 text-white" : "border-trait-fort bg-white text-encre-700"}`}>{m === "initial" ? tr({ fr: "Inhérent", en: "Inherent" }) : tr({ fr: "Résiduel", en: "Residual" })}</button>)}
          </div>
        </div>

        {loading && <p role="status" className="mt-10 text-encre-500">{tr({ fr: "Chargement de la cartographie…", en: "Loading the risk map…" })}</p>}
        {error && <div role="alert" className="mt-10 rounded-xl bg-red-50 p-5 text-red-800">{tr({ fr: "Impossible de charger les risques.", en: "Unable to load the risks." })} <button className="font-semibold underline" onClick={reload}>{tr({ fr: "Réessayer", en: "Retry" })}</button></div>}

        {!loading && !error && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex gap-2" role="group">{(["matrice", "tableau"] as const).map((v) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === v ? "bg-azur-50 text-azur-800" : "text-encre-500 hover:text-encre-900"}`}>{v === "matrice" ? tr({ fr: "Matrice", en: "Matrix" }) : tr({ fr: "Tableau", en: "Table" })}</button>)}</div>
                <LevelLegend />
              </div>
              {view === "matrice" ? (
                <div className="rounded-2xl border border-trait bg-white p-4 sm:p-6"><RiskMatrix risks={visible} mode={mode} selectedId={sel} onSelect={setSel} /></div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-trait">
                  <table className="w-full text-left text-sm"><caption className="sr-only">{tr({ fr: "Risques classés par criticité", en: "Risks ranked by criticality" })}</caption>
                    <thead className="bg-brume text-encre-500"><tr><th className="p-3">ID</th><th className="p-3">{tr({ fr: "Risque", en: "Risk" })}</th><th className="p-3">{tr({ fr: "Catégorie", en: "Category" })}</th><th className="p-3">{tr({ fr: "Niveau", en: "Level" })}</th></tr></thead>
                    <tbody>{sorted.map((r) => <tr key={r.id} onClick={() => setSel(r.id)} className={`cursor-pointer border-t border-trait hover:bg-azur-50 ${r.id === sel ? "bg-azur-50" : ""}`}><td className="p-3 font-mono">{r.id}</td><td className="p-3 font-semibold text-encre-900">{tr(r.title)}</td><td className="p-3 text-encre-500">{tr(CATEGORIES.find((c) => c.id === r.category)!.label)}</td><td className="p-3"><LevelBadge score={score(r)} /></td></tr>)}</tbody></table>
                </div>
              )}
              <ul className="mt-4 flex flex-wrap gap-3 text-sm text-encre-700" aria-label={tr({ fr: "Répartition", en: "Distribution" })}>{LEVELS.map((l, i) => <li key={l.n} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1" style={{ background: l.soft, color: l.color }}><i className={l.icon} aria-hidden /><span className="font-semibold">{counts[i]}</span> {tr({ fr: l.fr, en: l.en })}</li>)}</ul>
            </div>
            <aside aria-live="polite" className="lg:sticky lg:top-32 lg:self-start">
              {picked ? (
                <div className="rounded-2xl border border-trait bg-white p-6 shadow-n2">
                  <div className="flex items-center justify-between"><span className="font-mono text-sm text-encre-500">{picked.id}</span><LevelBadge score={score(picked)} big /></div>
                  <h2 className="mt-3 font-manrope text-xl font-extrabold text-encre-900">{tr(picked.title)}</h2>
                  <p className="mt-3 text-encre-700">{tr(picked.scenario)}</p>
                  <h3 className="mt-5 font-mono text-xs uppercase tracking-widest text-encre-500">{tr({ fr: "Indicateurs d'alerte", en: "Warning indicators" })}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-encre-700">{picked.indicators.map((x, i) => <li key={i} className="flex gap-2"><i className="ri-eye-line mt-0.5 text-azur-600" aria-hidden />{tr(x)}</li>)}</ul>
                  <h3 className="mt-5 font-mono text-xs uppercase tracking-widest text-encre-500">{tr({ fr: "Mesures de maîtrise", en: "Mitigations" })}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-encre-700">{picked.mitigations.map((x, i) => <li key={i} className="flex gap-2"><i className="ri-shield-check-line mt-0.5 text-emerald-600" aria-hidden />{tr(x)}</li>)}</ul>
                  {svc && <div className="mt-6"><Btn to={`/services/${svc.slug}`} variant="secondary" size="sm" arrow>{tr(svc.title)}</Btn></div>}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-trait-fort p-8 text-center text-encre-500"><i className="ri-cursor-line text-3xl text-azur-600" aria-hidden /><p className="mt-2">{tr({ fr: "Sélectionnez un risque dans la matrice ou le tableau pour voir son scénario, ses indicateurs et ses mesures.", en: "Select a risk in the matrix or table to see its scenario, indicators and mitigations." })}</p></div>
              )}
            </aside>
          </div>
        )}
      </Container></section>
    </>
  );
}
