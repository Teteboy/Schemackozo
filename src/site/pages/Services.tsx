import { useState } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../SiteLayout";
import { useSite, type Bi } from "../lang";
import { Accordion, Btn, Container, Reveal, SectionHead } from "../ui";
import { FAQ_GENERAL, SERVICES, img } from "../content";
import PageHero from "./PageHero";

const NEEDS: { id: string; label: Bi; slugs: string[] }[] = [
  { id: "all", label: { fr: "Tous", en: "All" }, slugs: SERVICES.map((s) => s.slug) },
  { id: "build", label: { fr: "Créer", en: "Build" }, slugs: ["developpement-web", "applications-mobiles"] },
  { id: "automate", label: { fr: "Automatiser", en: "Automate" }, slugs: ["ia-automatisation"] },
  { id: "secure", label: { fr: "Sécuriser", en: "Secure" }, slugs: ["cybersecurite-audit"] },
  { id: "host", label: { fr: "Héberger", en: "Host" }, slugs: ["cloud-infogerance"] },
  { id: "advise", label: { fr: "Conseiller", en: "Advise" }, slugs: ["conseil-integration"] },
];

export default function Services() {
  const { tr, money } = useSite();
  usePageMeta(tr({ fr: "Services", en: "Services" }), tr({ fr: "Développement web et mobile, IA, cybersécurité, cloud et conseil.", en: "Web and mobile development, AI, cybersecurity, cloud and consulting." }));
  const [need, setNeed] = useState("all");
  const list = SERVICES.filter((s) => NEEDS.find((n) => n.id === need)!.slugs.includes(s.slug));

  return (
    <>
      <PageHero
        crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: "Services" }]}
        eyebrow="Services"
        title={tr({ fr: "Six expertises pour vos systèmes numériques", en: "Six areas of expertise for your digital systems" })}
        lead={tr({ fr: "De la conception à l'exploitation, une équipe unique pour construire, automatiser, sécuriser et faire vivre vos plateformes.", en: "From design to operations, a single team to build, automate, secure and run your platforms." })}
        image={{ src: img("team-table"), alt: tr({ fr: "Vue du dessus d'une table de travail avec ordinateurs portables et mains d'une équipe", en: "Top view of a work table with laptops and a team's hands" }) }}
      />

      <section className="py-16">
        <Container>
          <div role="tablist" aria-label={tr({ fr: "Filtrer par besoin", en: "Filter by need" })} className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <button key={n.id} role="tab" aria-selected={need === n.id} onClick={() => setNeed(n.id)} className={`h-10 rounded-full px-5 text-sm font-semibold transition-colors ${need === n.id ? "bg-azur-600 text-white" : "border border-trait-fort bg-white text-encre-700 hover:border-azur-600"}`}>{tr(n.label)}</button>
            ))}
          </div>

          <div className="mt-12 space-y-16">
            {list.map((s, i) => (
              <Reveal key={s.slug}>
                <article className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
                  <div className="overflow-hidden rounded-2xl">
                    <img src={img(s.image)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  </div>
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-azur-100 text-azur-700"><i className={`${s.icon} text-2xl`} aria-hidden /></span>
                    <h2 className="mt-4 font-manrope text-[28px] font-extrabold text-encre-900">{tr(s.title)}</h2>
                    <p className="mt-3 text-[17px] leading-relaxed text-encre-700">{tr(s.intro)}</p>
                    <ul className="mt-5 grid gap-2 text-[15px] sm:grid-cols-1">
                      {s.deliverables.map((d, k) => <li key={k} className="flex gap-2"><i className="ri-check-line mt-0.5 text-azur-600" aria-hidden />{tr(d)}</li>)}
                    </ul>
                    <p className="mt-5 text-sm text-encre-500">{s.price ? `${tr({ fr: "À partir de", en: "From" })} ${money(s.price[0])} · ${tr({ fr: "indicatif", en: "indicative" })}` : tr({ fr: "Sur devis après cadrage", en: "Quoted after scoping" })}</p>
                    <div className="mt-6 flex flex-wrap gap-3"><Btn to={`/services/${s.slug}`} arrow>{tr({ fr: "Voir le détail", en: "See details" })}</Btn><Btn to="/devis" variant="secondary">{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn></div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-brume py-16">
        <Container>
          <SectionHead eyebrow={tr({ fr: "Modes de collaboration", en: "Ways of working" })} title={tr({ fr: "Choisissez la formule qui vous convient", en: "Pick the model that suits you" })} />
          <div className="mt-8 overflow-x-auto rounded-2xl border border-trait bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-azur-50 text-encre-900"><tr><th className="p-4 font-semibold"> </th><th className="p-4 font-semibold">{tr({ fr: "Forfait", en: "Fixed price" })}</th><th className="p-4 font-semibold">{tr({ fr: "Régie", en: "Time and materials" })}</th><th className="p-4 font-semibold">{tr({ fr: "Accompagnement", en: "Retainer" })}</th></tr></thead>
              <tbody className="divide-y divide-trait">
                {[
                  [tr({ fr: "Idéal pour", en: "Best for" }), tr({ fr: "Périmètre clair", en: "Clear scope" }), tr({ fr: "Besoin évolutif", en: "Evolving need" }), tr({ fr: "Exploitation continue", en: "Ongoing operations" })],
                  [tr({ fr: "Budget", en: "Budget" }), tr({ fr: "Fixe, validé au cadrage", en: "Fixed, agreed at scoping" }), tr({ fr: "Selon le temps passé", en: "Based on time spent" }), tr({ fr: "Mensuel", en: "Monthly" })],
                  [tr({ fr: "Pilotage", en: "Governance" }), tr({ fr: "Jalons et recette", en: "Milestones and acceptance" }), tr({ fr: "Revues hebdomadaires", en: "Weekly reviews" }), tr({ fr: "Comité mensuel", en: "Monthly committee" })],
                ].map((row, i) => (<tr key={i}>{row.map((c, k) => <td key={k} className={`p-4 ${k === 0 ? "font-semibold text-encre-900" : ""}`}>{c}</td>)}</tr>))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="max-w-3xl">
          <SectionHead eyebrow="FAQ" title={tr({ fr: "Vos questions", en: "Your questions" })} />
          <div className="mt-8"><Accordion items={FAQ_GENERAL.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></div>
          <p className="mt-6 text-sm text-encre-500">{tr({ fr: "Autre question ? ", en: "Another question? " })}<Link to="/contact" className="font-semibold text-azur-700 underline">{tr({ fr: "Écrivez-nous", en: "Write to us" })}</Link>.</p>
        </Container>
      </section>
    </>
  );
}
