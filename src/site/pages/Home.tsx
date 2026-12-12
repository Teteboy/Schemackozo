import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/services/api";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Accordion, Badge, Btn, Container, Eyebrow, NetworkRule, Photo, Reveal, SectionHead } from "../ui";
import { FAQ_GENERAL, FRAMEWORKS, PROCESS, SECTORS, SERVICES, TECHS, img } from "../content";
import RiskMatrix, { LevelLegend } from "../RiskMatrix";
import { useRisks } from "../useApi";

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  thumbnail_url?: string | null;
  tech_stack?: unknown[];
}

export default function Home() {
  const { tr, lang } = useSite();
  usePageMeta(undefined, tr({ fr: "SCHEMACKOZO conçoit des plateformes web et mobiles, des automatisations IA et des audits de cybersécurité depuis Yaoundé.", en: "SCHEMACKOZO builds web and mobile platforms, AI automation and cybersecurity audits from Yaoundé." }));
  const { data: risks } = useRisks();
  const [work, setWork] = useState<PortfolioItem[]>([]);

  useEffect(() => {
    api.get("/portfolio", { params: { featured: "true" } }).then((r) => setWork((r.data.data as PortfolioItem[]).slice(0, 3))).catch(() => setWork([]));
  }, []);

  return (
    <>
      {/* ───── Héro ───── */}
      <section className="relative overflow-hidden bg-azur-50">
        <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <Eyebrow>{tr({ fr: "Génie logiciel, IA et cybersécurité", en: "Software engineering, AI and cybersecurity" })}</Eyebrow>
            <h1 className="mt-4 font-manrope text-[40px] font-extrabold leading-[1.08] tracking-tight text-encre-900 sm:text-[56px]">
              {tr({ fr: "Des systèmes numériques solides pour les organisations qui comptent", en: "Solid digital systems for organizations that matter" })}
            </h1>
            <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-encre-700">
              {tr({ fr: "Depuis Yaoundé, nous concevons et exploitons des plateformes fiables : logiciels métier, IA appliquée et services sécurisés, avec des équipes qui restent à vos côtés après la livraison.", en: "From Yaoundé, we design and run reliable platforms: business software, applied AI and secured services, with teams that stay by your side after delivery." })}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn to="/devis" size="lg" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn>
              <Btn to="/services" size="lg" variant="secondary">{tr({ fr: "Découvrir nos services", en: "Explore our services" })}</Btn>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-encre-700">
              {[
                tr({ fr: "Code source remis", en: "Source code handed over" }),
                tr({ fr: "Paiement mobile intégré", en: "Mobile money built in" }),
                tr({ fr: "Suivi en espace client", en: "Client-space tracking" }),
              ].map((x) => (
                <li key={x} className="inline-flex items-center gap-2"><i className="ri-checkbox-circle-fill text-azur-600" aria-hidden />{x}</li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-n3">
              <img src={img("hero-team")} srcSet={`${img("hero-team", true)} 720w, ${img("hero-team")} 1600w`} sizes="(min-width:1024px) 560px, 100vw" alt={tr({ fr: "Équipe de développeurs travaillant ensemble devant un ordinateur", en: "Developers working together at a computer" })} className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]" fetchPriority="high" />
            </div>
            {/* Éléments d'interface superposés à la photo */}
            <div className="absolute -left-4 bottom-8 hidden w-56 rounded-2xl border border-trait bg-white p-4 shadow-n3 sm:block">
              <p className="font-mono text-[11px] uppercase tracking-wider text-encre-500">{tr({ fr: "Méthode", en: "Method" })}</p>
              <p className="mt-1 font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "5 étapes validées", en: "5 validated stages" })}</p>
              <div className="mt-3 flex gap-1" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < 3 ? "bg-azur-600" : "bg-azur-100"}`} />)}</div>
            </div>
            <Link to="/cartographie" className="absolute -right-2 top-6 hidden w-60 rounded-2xl border border-trait bg-white p-4 shadow-n3 transition-shadow hover:shadow-n3 sm:block">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-wider text-encre-500">{tr({ fr: "Cartographie", en: "Risk map" })}</p>
                <Badge>{tr({ fr: "Nouveau", en: "New" })}</Badge>
              </div>
              <p className="mt-1 text-sm font-semibold text-encre-900">{tr({ fr: "Évaluez vos risques en 10 minutes", en: "Assess your risks in 10 minutes" })}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-azur-700">{tr({ fr: "Commencer", en: "Start" })} <i className="ri-arrow-right-line" aria-hidden /></span>
            </Link>
          </div>
        </Container>
      </section>

      {/* ───── Chiffres vérifiables ───── */}
      <section aria-label={tr({ fr: "Repères", en: "At a glance" })} className="border-b border-trait">
        <Container className="grid grid-cols-2 gap-y-6 py-10 lg:grid-cols-4">
          {[
            { n: "6", t: tr({ fr: "expertises complémentaires", en: "complementary expertise areas" }) },
            { n: "5", t: tr({ fr: "étapes de méthode, de la découverte au suivi", en: "method stages, from discovery to follow-up" }) },
            { n: "13", t: tr({ fr: "risques types cartographiés", en: "typical risks mapped" }) },
            { n: "FR · EN", t: tr({ fr: "interface et accompagnement bilingues", en: "bilingual interface and support" }) },
          ].map((s) => (
            <div key={s.n} className="px-2 lg:border-l lg:border-trait lg:px-8 lg:first:border-l-0">
              <p className="font-manrope text-4xl font-extrabold text-azur-700">{s.n}</p>
              <p className="mt-1 text-sm text-encre-500">{s.t}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* ───── Services avec photos ───── */}
      <section className="py-20">
        <Container>
          <Reveal><SectionHead eyebrow={tr({ fr: "Services", en: "Services" })} title={tr({ fr: "De la conception à l'exploitation", en: "From design to operations" })} lead={tr({ fr: "Six expertises, une même exigence : rendre vos systèmes utiles et durables.", en: "Six areas of expertise, one standard: make your systems useful and lasting." })} /></Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.slug} delay={i * 60}>
                <Link to={`/services/${s.slug}`} className="group block h-full overflow-hidden rounded-2xl border border-trait bg-white transition-all hover:-translate-y-1 hover:border-azur-500 hover:shadow-n2">
                  <div className="aspect-[16/10] overflow-hidden bg-brume">
                    <img src={img(s.image, true)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-azur-100 text-azur-700"><i className={`${s.icon} text-xl`} aria-hidden /></span>
                    <h3 className="mt-4 font-manrope text-xl font-extrabold text-encre-900">{tr(s.title)}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-encre-500">{tr(s.short)}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-azur-700">{tr({ fr: "Découvrir", en: "Discover" })} <i className="ri-arrow-right-up-line transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ───── Cartographie des risques ───── */}
      <section className="bg-azur-50 py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>{tr({ fr: "Cartographie des risques", en: "Risk mapping" })}</Eyebrow>
            <h2 className="mt-3 font-manrope text-[32px] font-extrabold leading-tight text-encre-900 sm:text-[40px]">{tr({ fr: "Voyez ce qui menace votre activité", en: "See what threatens your business" })}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-encre-700">{tr({ fr: "Une matrice probabilité × impact pour situer vos risques numériques, une auto-évaluation de 10 minutes et un rapport avec un plan d'actions priorisé.", en: "A probability × impact matrix to place your digital risks, a 10-minute self-assessment and a report with a prioritized action plan." })}</p>
            <ul className="mt-6 space-y-3">
              {[
                tr({ fr: "13 risques types : cyber, fraude mobile, infrastructure, conformité", en: "13 typical risks: cyber, mobile fraud, infrastructure, compliance" }),
                tr({ fr: "Niveaux toujours lisibles : couleur, libellé et icône", en: "Levels always readable: color, label and icon" }),
                tr({ fr: "Référentiels : ISO 31000, ISO 27005, NIST CSF, EBIOS RM", en: "Frameworks: ISO 31000, ISO 27005, NIST CSF, EBIOS RM" }),
              ].map((x) => <li key={x} className="flex gap-3"><i className="ri-check-line mt-0.5 text-azur-600" aria-hidden />{x}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn to="/cartographie/evaluation" arrow>{tr({ fr: "Évaluer mon organisation", en: "Assess my organization" })}</Btn>
              <Btn to="/cartographie" variant="secondary">{tr({ fr: "Explorer la matrice", en: "Explore the matrix" })}</Btn>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-3xl border border-trait bg-white p-5 shadow-n2 sm:p-6">
              {risks ? <RiskMatrix risks={risks} compact /> : <div className="aspect-square animate-pulse rounded-2xl bg-brume" aria-busy />}
              <div className="mt-4 flex items-center justify-between gap-3">
                <LevelLegend />
              </div>
              <p className="mt-3 text-xs text-encre-500">{tr({ fr: "Exemples pédagogiques. Une analyse complète nécessite un audit.", en: "Educational examples. A full analysis requires an audit." })}</p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ───── SCHEMACKOZO OS ───── */}
      <section className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="order-2 lg:order-1">
            <Photo src={img("dashboard-dark")} small={img("dashboard-dark", true)} alt={tr({ fr: "Tableau de bord d'analyse de données affiché sur un écran", en: "Data analytics dashboard on a screen" })} ratio="aspect-[4/3]" />
          </Reveal>
          <Reveal className="order-1 lg:order-2">
            <Eyebrow>SCHEMACKOZO OS</Eyebrow>
            <h2 className="mt-3 font-manrope text-[32px] font-extrabold leading-tight text-encre-900 sm:text-[40px]">{tr({ fr: "Un espace de travail, des équipes alignées", en: "One workspace, aligned teams" })}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-encre-700">{tr({ fr: "Coordonnez projets, équipes, finances et relation client sans disperser l'information. Le système interne de SCHEMACKOZO, décliné pour votre organisation.", en: "Coordinate projects, teams, finance and customer relations without scattering information. SCHEMACKOZO's internal system, tailored to your organization." })}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ["ri-chat-3-line", tr({ fr: "Communication d'équipe", en: "Team communication" })],
                ["ri-kanban-view", tr({ fr: "Projets et tâches", en: "Projects and tasks" })],
                ["ri-time-line", tr({ fr: "Pointage et RH", en: "Attendance and HR" })],
                ["ri-money-dollar-circle-line", tr({ fr: "Finance et CRM", en: "Finance and CRM" })],
                ["ri-terminal-box-line", tr({ fr: "Dev Studio", en: "Dev Studio" })],
                ["ri-server-line", tr({ fr: "Supervision infrastructure", en: "Infrastructure monitoring" })],
              ].map(([icon, label]) => (
                <li key={label} className="flex items-center gap-3 rounded-xl border border-trait bg-white px-4 py-3 text-sm font-semibold text-encre-900"><i className={`${icon} text-lg text-azur-600`} aria-hidden />{label}</li>
              ))}
            </ul>
            <div className="mt-8"><Btn to="/solutions" arrow>{tr({ fr: "Découvrir SCHEMACKOZO OS", en: "Discover SCHEMACKOZO OS" })}</Btn></div>
          </Reveal>
        </Container>
      </section>

      {/* ───── Réalisations (API) ───── */}
      <section className="bg-brume py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal><SectionHead eyebrow={tr({ fr: "Réalisations", en: "Our work" })} title={tr({ fr: "Des projets livrés et mesurés", en: "Delivered, measured projects" })} /></Reveal>
            <Btn to="/realisations" variant="secondary" arrow>{tr({ fr: "Toutes les réalisations", en: "All projects" })}</Btn>
          </div>
          {work.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {work.map((w) => (
                <Link key={w.id} to={`/realisations/${w.id}`} className="group overflow-hidden rounded-2xl border border-trait bg-white transition-all hover:-translate-y-1 hover:shadow-n2">
                  <div className="aspect-[16/10] overflow-hidden bg-azur-50">
                    <img src={w.thumbnail_url || img("team-table", true)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <Badge>{w.category}</Badge>
                    <h3 className="mt-3 font-manrope text-lg font-extrabold text-encre-900">{w.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-encre-500">{w.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid items-center gap-8 rounded-3xl border border-trait bg-white p-6 md:grid-cols-2 md:p-8">
              <Photo src={img("coding-team")} small={img("coding-team", true)} alt={tr({ fr: "Équipe de développeurs au travail", en: "Developers at work" })} />
              <div>
                <h3 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Les études de cas arrivent", en: "Case studies are coming" })}</h3>
                <p className="mt-3 text-encre-700">{tr({ fr: "Nos réalisations validées sont publiées ici avec leurs résultats et une démonstration vidéo. En attendant, parlons de votre besoin.", en: "Our validated projects are published here with results and a video demo. In the meantime, let's talk about your need." })}</p>
                <div className="mt-5"><Btn to="/contact" arrow>{tr({ fr: "Nous contacter", en: "Contact us" })}</Btn></div>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* ───── Méthode ───── */}
      <section className="py-20">
        <Container>
          <Reveal><SectionHead eyebrow={tr({ fr: "Méthode", en: "Method" })} title={tr({ fr: "Un projet, cinq étapes", en: "One project, five stages" })} lead={tr({ fr: "Chaque étape a ses livrables et sa validation, visibles dans votre espace client.", en: "Each stage has its deliverables and sign-off, visible in your client space." })} center /></Reveal>
          <div className="relative mt-14">
            <div className="absolute inset-x-[10%] top-7 hidden lg:block"><NetworkRule /></div>
            <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
              {PROCESS.map((p, i) => (
                <Reveal key={i} delay={i * 80}>
                  <li className="relative text-center lg:px-2">
                    <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-azur-600 bg-white text-azur-700"><i className={`${p.icon} text-2xl`} aria-hidden /></span>
                    <p className="mt-4 font-mono text-xs text-encre-500">0{i + 1}</p>
                    <h3 className="font-manrope text-lg font-extrabold text-encre-900">{tr(p.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-encre-500">{tr(p.text)}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* ───── Pourquoi nous ───── */}
      <section className="bg-nuit-900 py-20 text-slate-300">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead light eyebrow={tr({ fr: "Pourquoi SCHEMACKOZO", en: "Why SCHEMACKOZO" })} title={tr({ fr: "Une équipe d'ingénieurs, des engagements clairs", en: "An engineering team, clear commitments" })} />
            <ul className="mt-8 space-y-5">
              {[
                [tr({ fr: "Transparence", en: "Transparency" }), tr({ fr: "Étapes, livrables et factures visibles dans votre espace client.", en: "Stages, deliverables and invoices visible in your client space." })],
                [tr({ fr: "Sécurité dès la conception", en: "Security by design" }), tr({ fr: "Contrôles d'accès, journalisation et revues avant chaque mise en production.", en: "Access control, logging and reviews before every release." })],
                [tr({ fr: "Autonomie", en: "Autonomy" }), tr({ fr: "Code source, documentation et formation remis pour que vous restiez maître de votre système.", en: "Source code, documentation and training handed over so you stay in control." })],
                [tr({ fr: "Ancrage local, standards internationaux", en: "Local roots, international standards" }), tr({ fr: "Paiement mobile, réalités réseau et référentiels ISO et NIST.", en: "Mobile money, network realities and ISO and NIST frameworks." })],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-4"><i className="ri-checkbox-circle-fill mt-1 text-xl text-ciel" aria-hidden /><div><h3 className="font-semibold text-white">{t}</h3><p className="mt-1 text-sm">{d}</p></div></li>
              ))}
            </ul>
          </div>
          <Photo src={img("office")} small={img("office", true)} alt={tr({ fr: "Grand espace de bureaux avec des équipes au travail", en: "Large office space with teams at work" })} ratio="aspect-[5/4]" />
        </Container>
      </section>

      {/* ───── Repères : technologies, référentiels, secteurs ───── */}
      <section className="py-20">
        <Container>
          <Reveal><SectionHead eyebrow={tr({ fr: "Expertise", en: "Expertise" })} title={tr({ fr: "Des repères pour décider", en: "Landmarks to decide" })} /></Reveal>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-trait p-6">
              <h3 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Technologies", en: "Technologies" })}</h3>
              <dl className="mt-4 space-y-3">
                {TECHS.map((t) => (<div key={t.cat.fr} className="flex gap-3 text-sm"><dt className="w-20 shrink-0 font-mono text-xs uppercase text-encre-500">{tr(t.cat)}</dt><dd className="text-encre-900">{t.items.join(" · ")}</dd></div>))}
              </dl>
            </div>
            <div className="rounded-2xl border border-trait p-6">
              <h3 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Référentiels suivis", en: "Frameworks followed" })}</h3>
              <p className="mt-2 text-sm text-encre-500">{tr({ fr: "Cadres de travail pour les audits et la cartographie des risques. La certification d'une organisation relève d'un organisme accrédité.", en: "Working frameworks for audits and risk mapping. Certifying an organization is the role of an accredited body." })}</p>
              <div className="mt-4 flex flex-wrap gap-2">{FRAMEWORKS.map((f) => <span key={f} className="rounded-md bg-azur-50 px-2.5 py-1 font-mono text-xs text-azur-800">{f}</span>)}</div>
            </div>
            <div className="rounded-2xl border border-trait p-6">
              <h3 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Secteurs accompagnés", en: "Sectors we support" })}</h3>
              <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                {SECTORS.map((s) => (<li key={s.id}><Link to={`/cartographie?secteur=${s.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-encre-900 hover:bg-azur-50"><i className={`${s.icon} text-azur-600`} aria-hidden />{tr(s.label)}</Link></li>))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ───── FAQ + contact ───── */}
      <section className="bg-brume py-20">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="FAQ" title={tr({ fr: "Questions fréquentes", en: "Frequently asked questions" })} />
            <div className="mt-8"><Accordion items={FAQ_GENERAL.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></div>
          </div>
          <QuickContact key={lang} />
        </Container>
      </section>
    </>
  );
}

function QuickContact() {
  const { tr } = useSite();
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.website) return; // champ piège anti-robot
    setState("loading");
    try {
      await api.post("/leads", { name: form.name, email: form.email, message: form.message });
      setState("ok");
      setForm({ name: "", email: "", message: "", website: "" });
    } catch {
      setState("error");
    }
  };

  const field = "mt-1.5 w-full rounded-lg border border-trait-fort bg-white px-4 py-3 text-encre-900 placeholder:text-encre-300 focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/20";
  return (
    <form onSubmit={submit} className="rounded-3xl border border-trait bg-white p-6 shadow-n2 sm:p-8" aria-labelledby="qc-title">
      <h2 id="qc-title" className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Parlons de votre projet", en: "Let's talk about your project" })}</h2>
      <p className="mt-2 text-encre-500">{tr({ fr: "Décrivez votre besoin, nous répondons sous un jour ouvré.", en: "Describe your need, we reply within one business day." })}</p>
      <div className="mt-6 grid gap-4">
        <label className="block text-sm font-semibold text-encre-900">{tr({ fr: "Nom", en: "Name" })}
          <input required className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
        </label>
        <label className="block text-sm font-semibold text-encre-900">{tr({ fr: "E-mail professionnel", en: "Work email" })}
          <input required type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold text-encre-900">{tr({ fr: "Votre besoin", en: "Your need" })}
          <textarea required rows={4} className={field} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </label>
        <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
        <Btn type="submit" size="lg" disabled={state === "loading"} className="w-full">{state === "loading" ? "…" : tr({ fr: "Envoyer la demande", en: "Send request" })}</Btn>
        {state === "ok" && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{tr({ fr: "Merci, votre demande est bien reçue. Nous revenons vers vous très vite.", en: "Thank you, your request was received. We will get back to you shortly." })}</p>}
        {state === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{tr({ fr: "L'envoi a échoué. Réessayez ou écrivez-nous à info@schemackozo.com.", en: "Sending failed. Try again or write to info@schemackozo.com." })}</p>}
      </div>
    </form>
  );
}
