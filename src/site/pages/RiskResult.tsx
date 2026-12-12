import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "@/services/api";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container } from "../ui";
import { SERVICES } from "../content";
import { LEVELS, levelOf, type AssessmentResult } from "../types";
import { LevelBadge } from "../RiskMatrix";
import PageHero from "./PageHero";
import NotFound from "./NotFound";

function Gauge({ value }: { value: number }) {
  const r = 70, c = 2 * Math.PI * r;
  const color = value >= 75 ? "#1F9D6B" : value >= 50 ? "#A67C00" : value >= 25 ? "#C4570A" : "#D7263D";
  return (
    <svg viewBox="0 0 180 180" className="mx-auto h-48 w-48" role="img" aria-label={`${value} / 100`}>
      <circle cx="90" cy="90" r={r} fill="none" stroke="#E6EDF5" strokeWidth="14" />
      <circle cx="90" cy="90" r={r} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 90 90)" />
      <text x="90" y="92" textAnchor="middle" className="fill-[#0B1F3A] font-manrope text-4xl font-extrabold" style={{ fontSize: 40, fontWeight: 800 }}>{value}</text>
      <text x="90" y="116" textAnchor="middle" style={{ fontSize: 12, fill: "#5B6B82" }}>/ 100</text>
    </svg>
  );
}

export default function RiskResult() {
  const { id } = useParams();
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Votre rapport de risques", en: "Your risk report" }));
  const [res, setRes] = useState<AssessmentResult | null | undefined>(undefined);
  useEffect(() => { api.get(`/risks/assessments/${id}`).then((r) => setRes(r.data.data.result)).catch(() => setRes(null)); }, [id]);
  if (res === undefined) return <Container className="py-32"><p role="status" className="text-encre-500">{tr({ fr: "Calcul du rapport…", en: "Building the report…" })}</p></Container>;
  if (res === null) return <NotFound />;
  const top = res.risks.slice(0, 5);
  const horizons = [["30j", tr({ fr: "Sous 30 jours", en: "Within 30 days" })], ["90j", tr({ fr: "Sous 90 jours", en: "Within 90 days" })], ["12m", tr({ fr: "Sous 12 mois", en: "Within 12 months" })]] as const;
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { to: "/cartographie", label: tr({ fr: "Cartographie", en: "Risk map" }) }, { label: tr({ fr: "Rapport", en: "Report" }) }]} eyebrow={tr({ fr: "Votre rapport", en: "Your report" })} title={tr({ fr: `Maturité : ${res.maturity.fr}`, en: `Maturity: ${res.maturity.en}` })} lead={tr({ fr: "Ce lien est privé : conservez-le pour retrouver votre rapport. Le résultat est indicatif et ne remplace pas un audit.", en: "This link is private: keep it to find your report. The result is indicative and does not replace an audit." })}>
        <div className="flex flex-wrap gap-3"><Btn type="button" variant="secondary" onClick={() => window.print()}>{tr({ fr: "Imprimer / PDF", en: "Print / PDF" })}</Btn><Btn to="/devis" arrow>{tr({ fr: "Parler à un expert", en: "Talk to an expert" })}</Btn></div>
      </PageHero>
      <section className="py-12"><Container className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-trait p-6 text-center"><Gauge value={res.globalScore} /><p className="mt-2 font-manrope text-lg font-extrabold text-encre-900">{tr(res.maturity)}</p></div>
          <div className="rounded-2xl border border-trait p-6"><h2 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Score par domaine", en: "Score by domain" })}</h2>
            <ul className="mt-4 space-y-3">{res.domains.map((d) => <li key={d.id}><div className="flex justify-between text-sm"><span className="text-encre-700">{tr(d.label)}</span><span className="font-mono font-semibold">{d.score}</span></div><div className="mt-1 h-2 rounded-full bg-azur-100" role="presentation"><div className="h-2 rounded-full bg-azur-600" style={{ width: `${d.score}%` }} /></div></li>)}</ul></div>
        </div>
        <div className="space-y-8">
          <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Vos cinq risques prioritaires", en: "Your top five risks" })}</h2>
            <ol className="mt-5 space-y-4">{top.map((r, i) => { const svc = SERVICES.find((s) => s.slug === r.service); const l = LEVELS[levelOf(r.criticality) - 1]; return (
              <li key={r.id} className="rounded-2xl border border-trait bg-white p-5" style={{ borderLeft: `4px solid ${l.color}` }}>
                <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-manrope font-extrabold text-encre-900">{i + 1}. {tr(r.title)} <span className="font-mono text-xs text-encre-500">{r.id}</span></h3><LevelBadge score={r.criticality} /></div>
                <ul className="mt-3 space-y-1 text-sm text-encre-700">{r.mitigations.slice(0, 2).map((m, k) => <li key={k} className="flex gap-2"><i className="ri-shield-check-line mt-0.5 text-emerald-600" aria-hidden />{tr(m)}</li>)}</ul>
                {svc && <Link to={`/services/${svc.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-azur-700 hover:underline">{tr(svc.title)}<i className="ri-arrow-right-line" aria-hidden /></Link>}
              </li>); })}</ol></div>
          <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Plan d'action", en: "Action plan" })}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">{horizons.map(([h, label]) => <div key={h} className="rounded-2xl bg-brume p-5"><p className="font-mono text-xs uppercase tracking-widest text-azur-700">{label}</p><ul className="mt-3 space-y-3 text-sm text-encre-700">{res.plan.filter((p) => p.horizon === h).map((p, i) => <li key={i}><span className="font-semibold text-encre-900">{tr(p.title)}</span><br />{tr(p.action)}</li>)}{!res.plan.some((p) => p.horizon === h) && <li className="text-encre-500">—</li>}</ul></div>)}</div></div>
          <div className="rounded-2xl bg-nuit-900 p-6 text-white sm:flex sm:items-center sm:justify-between"><p className="max-w-lg text-lg font-semibold">{tr({ fr: "Transformons ce plan en feuille de route avec nos experts.", en: "Let's turn this plan into a roadmap with our experts." })}</p><div className="mt-4 sm:mt-0"><Btn to="/devis" variant="light" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn></div></div>
        </div>
      </Container></section>
    </>
  );
}
