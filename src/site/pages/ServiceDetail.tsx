import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Accordion, Btn, Container, Reveal, SectionHead } from "../ui";
import { PROCESS, SERVICES, img } from "../content";
import PageHero from "./PageHero";
import NotFound from "./NotFound";

export default function ServiceDetail() {
  const { slug } = useParams();
  const { tr, money } = useSite();
  const s = SERVICES.find((x) => x.slug === slug);
  usePageMeta(s ? tr(s.title) : undefined, s ? tr(s.short) : undefined);
  if (!s) return <NotFound />;
  const related = SERVICES.filter((x) => x.slug !== s.slug).slice(0, 3);

  return (
    <>
      <PageHero
        crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { to: "/services", label: "Services" }, { label: tr(s.title) }]}
        eyebrow="Services"
        title={tr(s.title)}
        lead={tr(s.intro)}
        image={{ src: img(s.image), alt: tr(s.short) }}
      >
        <div className="flex flex-wrap gap-3"><Btn to="/devis" size="lg" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn>{s.slug === "cybersecurite-audit" && <Btn to="/cartographie" size="lg" variant="secondary">{tr({ fr: "Cartographie des risques", en: "Risk mapping" })}</Btn>}</div>
      </PageHero>

      <section className="py-16">
        <Container>
          <SectionHead eyebrow={tr({ fr: "Ce que nous faisons", en: "What we do" })} title={tr({ fr: "Un périmètre complet, de A à Z", en: "A complete scope, end to end" })} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {s.does.map((d, i) => (
              <Reveal key={i} delay={i * 50}>
                <div className="h-full rounded-2xl border border-trait bg-white p-6">
                  <span className="font-mono text-xs text-azur-700">0{i + 1}</span>
                  <p className="mt-2 font-semibold text-encre-900">{tr(d)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-brume py-16">
        <Container>
          <SectionHead eyebrow={tr({ fr: "Comment nous travaillons", en: "How we work" })} title={tr({ fr: "Cinq étapes, chacune validée", en: "Five stages, each validated" })} />
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {PROCESS.map((p, i) => (
              <li key={i} className="rounded-2xl border border-trait bg-white p-5">
                <i className={`${p.icon} text-2xl text-azur-600`} aria-hidden />
                <p className="mt-3 font-manrope font-extrabold text-encre-900">{i + 1}. {tr(p.title)}</p>
                <p className="mt-1 text-sm text-encre-500">{tr(p.text)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-10 lg:grid-cols-3">
          <div className="rounded-2xl border border-trait p-6">
            <h2 className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Livrables", en: "Deliverables" })}</h2>
            <ul className="mt-4 space-y-3">{s.deliverables.map((d, i) => <li key={i} className="flex gap-2"><i className="ri-check-line mt-0.5 text-azur-600" aria-hidden />{tr(d)}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-trait p-6">
            <h2 className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Technologies et cadres", en: "Technologies and frameworks" })}</h2>
            <div className="mt-4 flex flex-wrap gap-2">{s.techs.map((t) => <span key={t} className="rounded-md bg-azur-50 px-2.5 py-1 font-mono text-xs text-azur-800">{t}</span>)}</div>
          </div>
          <div className="rounded-2xl border border-trait p-6">
            <h2 className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Budget indicatif", en: "Indicative budget" })}</h2>
            <p className="mt-4 font-manrope text-2xl font-extrabold text-azur-700">{s.price ? `${money(s.price[0])} - ${money(s.price[1])}` : tr({ fr: "Sur devis", en: "On quote" })}</p>
            <p className="mt-2 text-sm text-encre-500">{tr({ fr: "Fourchette indicative selon périmètre. Un devis ferme suit le cadrage.", en: "Indicative range depending on scope. A firm quote follows scoping." })}</p>
          </div>
        </Container>
      </section>

      <section className="bg-brume py-16">
        <Container className="max-w-3xl">
          <SectionHead eyebrow="FAQ" title={tr({ fr: "Questions sur ce service", en: "Questions about this service" })} />
          <div className="mt-8"><Accordion items={s.faq.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionHead title={tr({ fr: "Services associés", en: "Related services" })} />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} to={`/services/${r.slug}`} className="group rounded-2xl border border-trait p-6 transition-all hover:-translate-y-1 hover:border-azur-500 hover:shadow-n2">
                <i className={`${r.icon} text-2xl text-azur-600`} aria-hidden />
                <h3 className="mt-3 font-manrope text-lg font-extrabold text-encre-900">{tr(r.title)}</h3>
                <p className="mt-1 text-sm text-encre-500">{tr(r.short)}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
