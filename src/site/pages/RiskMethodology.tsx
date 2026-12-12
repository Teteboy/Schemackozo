import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container, SectionHead } from "../ui";
import { FRAMEWORKS, GLOSSARY } from "../content";
import { LEVELS } from "../types";
import PageHero from "./PageHero";

export default function RiskMethodology() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Méthodologie de la cartographie", en: "Risk map methodology" }));
  const ranges = ["1 – 3", "4 – 6", "7 – 10", "11 – 16", "17 – 25"];
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { to: "/cartographie", label: tr({ fr: "Cartographie", en: "Risk map" }) }, { label: tr({ fr: "Méthodologie", en: "Methodology" }) }]} eyebrow={tr({ fr: "Méthodologie", en: "Methodology" })} title={tr({ fr: "Comment la cartographie est construite", en: "How the risk map is built" })} lead={tr({ fr: "Une méthode simple et transparente, inspirée des référentiels internationaux, pour que vous sachiez ce que chaque chiffre signifie.", en: "A simple, transparent method inspired by international frameworks, so you know what every number means." })} />
      <section className="py-14"><Container className="max-w-4xl space-y-14">
        <div><SectionHead title={tr({ fr: "Criticité = probabilité × impact", en: "Criticality = probability × impact" })} lead={tr({ fr: "Chaque risque reçoit une probabilité et un impact de 1 à 5. Leur produit donne une criticité de 1 à 25, répartie en cinq niveaux.", en: "Each risk gets a probability and an impact from 1 to 5. Their product gives a criticality from 1 to 25, split into five levels." })} />
          <ul className="mt-6 grid gap-3 sm:grid-cols-5">{LEVELS.map((l, i) => <li key={l.n} className="rounded-xl p-4 text-center" style={{ background: l.soft, color: l.color }}><i className={`${l.icon} text-2xl`} aria-hidden /><p className="mt-1 font-semibold">{tr({ fr: l.fr, en: l.en })}</p><p className="font-mono text-sm">{ranges[i]}</p></li>)}</ul></div>
        <div><SectionHead title={tr({ fr: "Du risque inhérent au risque résiduel", en: "From inherent to residual risk" })} lead={tr({ fr: "Dans l'auto-évaluation, vos réponses mesurent l'efficacité de vos mesures actuelles (de 0 à 3). Plus elles sont solides, plus la probabilité ajustée de chaque risque diminue, jusqu'à 60 % de réduction, sans jamais passer sous 1. L'impact ne change pas : seule la probabilité est réduite.", en: "In the self-assessment, your answers measure how effective your current controls are (0 to 3). The stronger they are, the more each risk's adjusted probability falls, by up to 60%, never below 1. Impact does not change: only probability is reduced." })} /></div>
        <div><SectionHead title={tr({ fr: "Score de maturité", en: "Maturity score" })} lead={tr({ fr: "Seize questions couvrent huit domaines. Le score global (0 à 100) est la moyenne des domaines. Il se lit : Insuffisant, Fragile, Maîtrisé, Solide.", en: "Sixteen questions cover eight domains. The global score (0 to 100) is the average across domains. It reads: Insufficient, Fragile, Controlled, Solid." })} /></div>
        <div><SectionHead title={tr({ fr: "Référentiels de référence", en: "Reference frameworks" })} lead={tr({ fr: "La structure s'inspire de ces référentiels. Elle ne constitue pas une certification ni une évaluation de conformité.", en: "The structure draws on these frameworks. It is not a certification or a compliance assessment." })} /><div className="mt-5 flex flex-wrap gap-2">{FRAMEWORKS.map((f) => <span key={f} className="rounded-full border border-trait-fort px-3 py-1 font-mono text-sm text-encre-700">{f}</span>)}</div></div>
        <div><SectionHead title={tr({ fr: "Limites", en: "Limits" })} lead={tr({ fr: "Les probabilités et impacts de la cartographie publique sont des estimations générales, ajustées par secteur. Seul un audit sur votre système produit une évaluation fiable.", en: "Probabilities and impacts in the public map are general estimates adjusted by sector. Only an audit of your system gives a reliable assessment." })} /></div>
        <dl className="grid gap-3 md:grid-cols-2">{GLOSSARY.map((g) => <div key={g.term.fr} className="rounded-xl border border-trait p-4"><dt className="font-semibold text-encre-900">{tr(g.term)}</dt><dd className="text-sm text-encre-500">{tr(g.def)}</dd></div>)}</dl>
        <div className="flex gap-3"><Btn to="/cartographie/evaluation" arrow>{tr({ fr: "Commencer l'évaluation", en: "Start the assessment" })}</Btn><Btn to="/cartographie" variant="secondary">{tr({ fr: "Retour à la carte", en: "Back to the map" })}</Btn></div>
      </Container></section>
    </>
  );
}
