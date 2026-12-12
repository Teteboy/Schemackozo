import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Accordion, Btn, Container, SectionHead } from "../ui";
import { FAQ_GENERAL, PLANS } from "../content";
import PageHero from "./PageHero";

export default function Pricing() {
  const { tr, money } = useSite();
  usePageMeta(tr({ fr: "Tarifs", en: "Pricing" }), tr({ fr: "Formules indicatives en FCFA pour vos projets web, mobile et sécurité.", en: "Indicative plans in XAF for your web, mobile and security projects." }));
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Tarifs", en: "Pricing" }) }]} eyebrow={tr({ fr: "Tarifs", en: "Pricing" })} title={tr({ fr: "Des formules claires, un devis ferme après cadrage", en: "Clear plans, a firm quote after scoping" })} lead={tr({ fr: "Les montants ci-dessous sont des fourchettes indicatives en FCFA. Le prix final dépend du périmètre, de la complexité et du délai.", en: "Amounts below are indicative ranges in XAF. The final price depends on scope, complexity and deadline." })} />
      <section className="py-16"><Container>
        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.id} className={`relative flex flex-col rounded-3xl border bg-white p-8 ${p.featured ? "border-azur-600 shadow-n3" : "border-trait shadow-n1"}`}>
              {p.featured && <span className="absolute -top-3 left-8 rounded-full bg-azur-600 px-3 py-1 text-xs font-bold text-white">{tr({ fr: "Le plus choisi", en: "Most chosen" })}</span>}
              <h3 className="font-manrope text-2xl font-extrabold text-encre-900">{tr(p.name)}</h3>
              <p className="mt-1 text-encre-500">{tr(p.tagline)}</p>
              <p className="mt-6 font-manrope text-3xl font-extrabold text-encre-900">{p.price ? <>{money(p.price[0])}<span className="text-lg font-semibold text-encre-500"> – {money(p.price[1])}</span></> : tr({ fr: "Sur devis", en: "Custom quote" })}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-encre-700">{p.features.map((f, i) => <li key={i} className="flex gap-3"><i className="ri-check-line mt-0.5 text-azur-600" aria-hidden />{tr(f)}</li>)}</ul>
              <Btn to="/devis" variant={p.featured ? "primary" : "secondary"} className="mt-8" arrow>{tr({ fr: "Demander ce devis", en: "Request this quote" })}</Btn>
            </div>
          ))}
        </div>
      </Container></section>
      <section className="bg-brume py-16"><Container className="max-w-3xl"><SectionHead title={tr({ fr: "Questions sur les tarifs", en: "Pricing questions" })} /><div className="mt-8"><Accordion items={FAQ_GENERAL.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></div></Container></section>
    </>
  );
}
