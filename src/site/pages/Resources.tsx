import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Accordion, Btn, Container, NetworkRule, SectionHead } from "../ui";
import { FAQ_GENERAL, GLOSSARY, PROCESS } from "../content";
import PageHero from "./PageHero";

export default function Resources() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Ressources", en: "Resources" }), tr({ fr: "FAQ, glossaire du risque et méthode de travail.", en: "FAQ, risk glossary and way of working." }));
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Ressources", en: "Resources" }) }]} eyebrow={tr({ fr: "Ressources", en: "Resources" })} title={tr({ fr: "Comprendre, comparer, décider", en: "Understand, compare, decide" })} lead={tr({ fr: "Les réponses aux questions fréquentes, le vocabulaire du risque et notre méthode de travail.", en: "Answers to common questions, risk vocabulary and our way of working." })} />
      <section id="faq" className="scroll-mt-32 py-16"><Container className="max-w-3xl"><SectionHead eyebrow="FAQ" title={tr({ fr: "Questions fréquentes", en: "Frequently asked questions" })} /><div className="mt-8"><Accordion items={FAQ_GENERAL.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></div></Container></section>
      <section id="glossaire" className="scroll-mt-32 bg-brume py-16"><Container><SectionHead eyebrow={tr({ fr: "Glossaire", en: "Glossary" })} title={tr({ fr: "Le vocabulaire du risque", en: "Risk vocabulary" })} />
        <dl className="mt-8 grid gap-4 md:grid-cols-2">{GLOSSARY.map((g) => <div key={g.term.fr} className="rounded-2xl border border-trait bg-white p-5"><dt className="font-manrope text-lg font-extrabold text-encre-900">{tr(g.term)}</dt><dd className="mt-1 text-encre-700">{tr(g.def)}</dd></div>)}</dl>
        <div className="mt-8"><Btn to="/cartographie/methodologie" variant="secondary" arrow>{tr({ fr: "Méthodologie complète", en: "Full methodology" })}</Btn></div></Container></section>
      <section id="methode" className="scroll-mt-32 py-16"><Container><SectionHead eyebrow={tr({ fr: "Méthode", en: "Method" })} title={tr({ fr: "Cinq étapes, du premier échange au suivi", en: "Five stages, from first call to follow-up" })} /><NetworkRule className="mt-8" />
        <ol className="mt-8 grid gap-5 md:grid-cols-5">{PROCESS.map((p, i) => <li key={i} className="rounded-2xl border border-trait p-5"><i className={`${p.icon} text-2xl text-azur-600`} aria-hidden /><p className="mt-3 font-manrope font-extrabold text-encre-900">{i + 1}. {tr(p.title)}</p><p className="mt-1 text-sm text-encre-500">{tr(p.text)}</p></li>)}</ol></Container></section>
    </>
  );
}
