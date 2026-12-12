import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container, Eyebrow, Photo, Reveal, SectionHead } from "../ui";
import { img } from "../content";
import PageHero from "./PageHero";

const MODULES = [
  { icon: "ri-chat-3-line", t: { fr: "Communication d'équipe", en: "Team communication" }, d: { fr: "Canaux, messages directs, fichiers partagés et appels intégrés.", en: "Channels, direct messages, shared files and built-in calls." } },
  { icon: "ri-kanban-view", t: { fr: "Projets et tâches", en: "Projects and tasks" }, d: { fr: "Tableaux, jalons, charge et suivi d'avancement par client.", en: "Boards, milestones, workload and per-client progress tracking." } },
  { icon: "ri-time-line", t: { fr: "Pointage et RH", en: "Attendance and HR" }, d: { fr: "Présences, congés, fiches d'équipe et validations.", en: "Attendance, leave, team records and approvals." } },
  { icon: "ri-money-dollar-circle-line", t: { fr: "Finance", en: "Finance" }, d: { fr: "Facturation, paiements mobile money, dépenses et tableaux de trésorerie.", en: "Invoicing, mobile-money payments, expenses and cash dashboards." } },
  { icon: "ri-contacts-book-2-line", t: { fr: "Relation client (CRM)", en: "Customer relations (CRM)" }, d: { fr: "Prospects, devis, historique d'échanges et relances.", en: "Leads, quotes, interaction history and follow-ups." } },
  { icon: "ri-terminal-box-line", t: { fr: "Dev Studio", en: "Dev Studio" }, d: { fr: "Dépôts, déploiements, journaux et environnements de test.", en: "Repositories, deployments, logs and test environments." } },
  { icon: "ri-server-line", t: { fr: "Supervision infrastructure", en: "Infrastructure monitoring" }, d: { fr: "Disponibilité, alertes et état des services en un coup d'œil.", en: "Availability, alerts and service status at a glance." } },
  { icon: "ri-shield-check-line", t: { fr: "Sécurité et audit", en: "Security and audit" }, d: { fr: "Rôles, authentification à deux facteurs et journal des actions.", en: "Roles, two-factor authentication and action log." } },
];

export default function Solutions() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "SCHEMACKOZO OS", en: "SCHEMACKOZO OS" }), tr({ fr: "Le système de travail de SCHEMACKOZO : projets, équipes, finance et CRM réunis.", en: "SCHEMACKOZO's operating workspace: projects, teams, finance and CRM together." }));
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Solutions", en: "Solutions" }) }]} eyebrow="SCHEMACKOZO OS" title={tr({ fr: "Un espace de travail unique pour piloter votre organisation", en: "One workspace to run your organization" })} lead={tr({ fr: "Le système que nous utilisons au quotidien, décliné pour vos équipes : tout ce qui fait avancer un projet, au même endroit.", en: "The system we use every day, tailored to your teams: everything that moves a project forward, in one place." })} image={{ src: img("dashboard-dark"), alt: tr({ fr: "Tableau de bord de données affiché sur un écran", en: "Data dashboard on a screen" }) }}>
        <div className="flex flex-wrap gap-3"><Btn to="/devis" size="lg" arrow>{tr({ fr: "Planifier une démonstration", en: "Book a demo" })}</Btn><Btn to="/tarifs" size="lg" variant="secondary">{tr({ fr: "Voir les tarifs", en: "See pricing" })}</Btn></div>
      </PageHero>
      <section className="py-20"><Container>
        <Reveal><SectionHead eyebrow={tr({ fr: "Modules", en: "Modules" })} title={tr({ fr: "Huit modules, une seule base de données", en: "Eight modules, one database" })} lead={tr({ fr: "Activez ce dont vous avez besoin. Les modules partagent les mêmes clients, projets et utilisateurs.", en: "Turn on what you need. Modules share the same clients, projects and users." })} /></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m, i) => <Reveal key={m.icon} delay={i * 50}><div className="h-full rounded-2xl border border-trait bg-white p-6 transition-shadow hover:shadow-n2"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-azur-50 text-azur-700"><i className={`${m.icon} text-2xl`} aria-hidden /></span><h3 className="mt-4 font-manrope text-lg font-extrabold text-encre-900">{tr(m.t)}</h3><p className="mt-1.5 text-sm leading-relaxed text-encre-500">{tr(m.d)}</p></div></Reveal>)}
        </div>
      </Container></section>
      <section className="bg-brume py-20"><Container className="grid items-center gap-12 lg:grid-cols-2">
        <Photo src={img("meeting")} small={img("meeting", true)} alt={tr({ fr: "Équipe réunie autour d'un ordinateur portable", en: "Team gathered around a laptop" })} />
        <div><Eyebrow>{tr({ fr: "Espace client", en: "Client space" })}</Eyebrow><h2 className="mt-3 font-manrope text-[32px] font-extrabold text-encre-900">{tr({ fr: "Vos clients suivent leurs projets en toute transparence", en: "Your clients follow their projects transparently" })}</h2>
          <ul className="mt-6 space-y-3 text-encre-700">{[tr({ fr: "Étapes, livrables et démonstrations vidéo", en: "Stages, deliverables and video demos" }), tr({ fr: "Tickets de support et échanges centralisés", en: "Support tickets and centralised conversations" }), tr({ fr: "Factures et paiements Orange Money, MTN MoMo, carte", en: "Invoices and payments by Orange Money, MTN MoMo, card" })].map((x) => <li key={x} className="flex gap-3"><i className="ri-check-line mt-0.5 text-azur-600" aria-hidden />{x}</li>)}</ul>
          <div className="mt-8 flex gap-3"><Btn to="/login" variant="secondary">{tr({ fr: "Accéder à mon espace", en: "Open my space" })}</Btn><Btn to="/contact" arrow>{tr({ fr: "Nous contacter", en: "Contact us" })}</Btn></div></div>
      </Container></section>
    </>
  );
}
