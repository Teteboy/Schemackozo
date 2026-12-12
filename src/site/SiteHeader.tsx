import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useSite } from "./lang";
import { CONTACT, LOGO, SERVICES, img } from "./content";
import { Btn, Badge } from "./ui";

type MenuId = "services" | "solutions" | "ressources" | "entreprise" | null;

export default function SiteHeader() {
  const { tr, lang, setLang } = useSite();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuId>(null);
  const [mobile, setMobile] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuId>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    setMenu(null);
    setMobile(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const open = (id: MenuId) => {
    window.clearTimeout(closeTimer.current);
    setMenu(id);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenu(null), 140);
  };

  const dash = user?.role === "admin" || user?.role === "staff" ? "/admin" : "/dashboard";
  const link = "relative inline-flex h-[76px] items-center gap-1 whitespace-nowrap px-3 text-[15px] font-semibold text-encre-700 transition-colors hover:text-azur-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600";
  const active = "!text-azur-700 after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-azur-600";

  const trigger = (id: Exclude<MenuId, null>, label: string, paths: string[]) => (
    <div key={id} onMouseEnter={() => open(id)} onMouseLeave={scheduleClose}>
      <button
        type="button"
        aria-expanded={menu === id}
        aria-haspopup="true"
        onClick={() => setMenu(menu === id ? null : id)}
        className={`${link} ${paths.some((p) => location.pathname.startsWith(p)) ? active : ""}`}
      >
        {label}
        <i className={`ri-arrow-down-s-line text-lg transition-transform ${menu === id ? "rotate-180" : ""}`} aria-hidden />
      </button>
    </div>
  );

  const T = {
    services: tr({ fr: "Services", en: "Services" }),
    solutions: tr({ fr: "Solutions", en: "Solutions" }),
    risk: tr({ fr: "Cartographie des risques", en: "Risk mapping" }),
    work: tr({ fr: "Réalisations", en: "Our work" }),
    resources: tr({ fr: "Ressources", en: "Resources" }),
    company: tr({ fr: "Entreprise", en: "Company" }),
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Barre d'information */}
      <div className="hidden bg-nuit-900 text-[13px] text-slate-300 lg:block">
        <div className="mx-auto flex h-10 max-w-[1200px] items-center justify-between px-8">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2"><i className="ri-map-pin-2-line text-ciel" aria-hidden />{tr(CONTACT.city)}</span>
            <span className="inline-flex items-center gap-2"><i className="ri-time-line text-ciel" aria-hidden />{tr(CONTACT.hours)}</span>
            <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 hover:text-white"><i className="ri-mail-line text-ciel" aria-hidden />{CONTACT.email}</a>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/cartographie" className="inline-flex items-center gap-2 hover:text-white">
              <i className="ri-radar-line text-ciel" aria-hidden />
              {T.risk}
              <Badge>{tr({ fr: "Nouveau", en: "New" })}</Badge>
            </Link>
            <div className="flex items-center rounded-md border border-white/15 p-0.5" role="group" aria-label={tr({ fr: "Langue", en: "Language" })}>
              {(["fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${lang === l ? "bg-white text-nuit-900" : "text-slate-300 hover:text-white"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Barre principale */}
      <div className={`border-b backdrop-blur-xl transition-all ${scrolled ? "border-trait bg-white/80 shadow-n2" : "border-transparent bg-white/95"}`}>
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between px-4 sm:px-8 lg:h-[76px]">
          <Link to="/" className="flex items-center gap-3" aria-label="SCHEMACKOZO">
            <img src={LOGO} alt="SCHEMACKOZO" className="h-12 w-auto lg:h-14" />
          </Link>

          <nav className="hidden items-center lg:flex" aria-label={tr({ fr: "Navigation principale", en: "Main navigation" })}>
            {trigger("services", T.services, ["/services"])}
            {trigger("solutions", T.solutions, ["/solutions", "/tarifs"])}
            <NavLink to="/cartographie" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>{T.risk}</NavLink>
            <NavLink to="/realisations" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>{T.work}</NavLink>
            {trigger("ressources", T.resources, ["/ressources"])}
            {trigger("entreprise", T.company, ["/a-propos", "/contact", "/carrieres"])}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {isAuthenticated ? (
              <Btn to={dash} variant="secondary"><i className="ri-user-line" aria-hidden />{user?.role === "admin" || user?.role === "staff" ? tr({ fr: "Administration", en: "Administration" }) : tr({ fr: "Mon espace", en: "My space" })}</Btn>
            ) : (
              <Btn to="/login" variant="secondary"><i className="ri-user-line" aria-hidden />{tr({ fr: "Espace client", en: "Client area" })}</Btn>
            )}
            <Btn to="/devis" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-encre-900 hover:bg-azur-50 lg:hidden"
            aria-label={mobile ? tr({ fr: "Fermer le menu", en: "Close menu" }) : tr({ fr: "Ouvrir le menu", en: "Open menu" })}
            aria-expanded={mobile}
            onClick={() => setMobile((v) => !v)}
          >
            <i className={`${mobile ? "ri-close-line" : "ri-menu-3-line"} text-2xl`} aria-hidden />
          </button>
        </div>

        {/* Grands menus (bureau) */}
        <div
          onMouseEnter={() => menu && open(menu)}
          onMouseLeave={scheduleClose}
          className={`absolute inset-x-0 top-full hidden border-b border-trait bg-white shadow-n3 transition-all duration-200 lg:block ${menu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}
        >
          <div className="mx-auto max-w-[1200px] px-8 py-8">
            {menu === "services" && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-2 gap-x-6 gap-y-2">
                  {SERVICES.map((s) => (
                    <Link key={s.slug} to={`/services/${s.slug}`} className="group flex gap-4 rounded-xl p-3 hover:bg-azur-50">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-azur-100 text-azur-700"><i className={`${s.icon} text-xl`} aria-hidden /></span>
                      <span>
                        <span className="block font-semibold text-encre-900 group-hover:text-azur-700">{tr(s.title)}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-encre-500">{tr(s.short)}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <MenuFeature image="team-table" title={tr({ fr: "Voir nos réalisations", en: "See our work" })} text={tr({ fr: "Projets livrés, résultats mesurés et démonstrations vidéo.", en: "Delivered projects, measured results and video demos." })} to="/realisations" />
              </div>
            )}
            {menu === "solutions" && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-2 gap-x-6 gap-y-2">
                  <MenuItem to="/solutions" icon="ri-dashboard-3-line" title="SCHEMACKOZO OS" text={tr({ fr: "Le système interne : communication, projets, RH, finance, CRM, Dev Studio.", en: "The internal system: communication, projects, HR, finance, CRM, Dev Studio." })} />
                  <MenuItem to="/dashboard" icon="ri-user-star-line" title={tr({ fr: "Portail client", en: "Client portal" })} text={tr({ fr: "Suivez vos projets, tickets, livrables et factures.", en: "Follow your projects, tickets, deliverables and invoices." })} />
                  <MenuItem to="/cartographie" icon="ri-radar-line" title={tr({ fr: "Cartographie des risques", en: "Risk mapping" })} text={tr({ fr: "Matrice interactive, auto-évaluation et rapport.", en: "Interactive matrix, self-assessment and report." })} />
                  <MenuItem to="/tarifs" icon="ri-price-tag-3-line" title={tr({ fr: "Tarifs", en: "Pricing" })} text={tr({ fr: "Offres Essentiel, Croissance et Entreprise.", en: "Essential, Growth and Enterprise plans." })} />
                </div>
                <MenuFeature image="dashboard-dark" title={tr({ fr: "Découvrir SCHEMACKOZO OS", en: "Discover SCHEMACKOZO OS" })} text={tr({ fr: "Un espace de travail unique pour toute l'entreprise.", en: "One workspace for the whole company." })} to="/solutions" />
              </div>
            )}
            {menu === "ressources" && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-2 gap-x-6 gap-y-2">
                  <MenuItem to="/ressources#faq" icon="ri-question-line" title="FAQ" text={tr({ fr: "Réponses aux questions fréquentes.", en: "Answers to common questions." })} />
                  <MenuItem to="/ressources#glossaire" icon="ri-book-2-line" title={tr({ fr: "Glossaire du risque", en: "Risk glossary" })} text={tr({ fr: "Menace, vulnérabilité, risque résiduel : les termes clés.", en: "Threat, vulnerability, residual risk: the key terms." })} />
                  <MenuItem to="/ressources#methode" icon="ri-flow-chart" title={tr({ fr: "Méthode de travail", en: "How we work" })} text={tr({ fr: "Cinq étapes, de la découverte au suivi.", en: "Five stages, from discovery to follow-up." })} />
                  <MenuItem to="/cartographie/methodologie" icon="ri-compass-3-line" title={tr({ fr: "Méthodologie des risques", en: "Risk methodology" })} text={tr({ fr: "Échelles, criticité et référentiels utilisés.", en: "Scales, criticality and frameworks used." })} />
                </div>
                <MenuFeature image="network-earth" title={tr({ fr: "Évaluer mon organisation", en: "Assess my organization" })} text={tr({ fr: "Dix minutes, gratuit, rapport personnalisé.", en: "Ten minutes, free, personalized report." })} to="/cartographie/evaluation" />
              </div>
            )}
            {menu === "entreprise" && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-2 gap-x-6 gap-y-2">
                  <MenuItem to="/a-propos" icon="ri-building-2-line" title={tr({ fr: "À propos", en: "About" })} text={tr({ fr: "Mission, valeurs et ancrage à Yaoundé.", en: "Mission, values and our Yaoundé roots." })} />
                  <MenuItem to="/a-propos#equipe" icon="ri-group-line" title={tr({ fr: "Équipe", en: "Team" })} text={tr({ fr: "Les personnes derrière vos projets.", en: "The people behind your projects." })} />
                  <MenuItem to="/carrieres" icon="ri-briefcase-4-line" title={tr({ fr: "Carrières", en: "Careers" })} text={tr({ fr: "Rejoignez une équipe d'ingénieurs.", en: "Join an engineering team." })} />
                  <MenuItem to="/contact" icon="ri-chat-3-line" title="Contact" text={tr({ fr: "Écrivez-nous ou prenez rendez-vous.", en: "Write to us or book a call." })} />
                </div>
                <MenuFeature image="office" title={tr({ fr: "Parlons de votre projet", en: "Let's talk about your project" })} text={tr({ fr: "Réponse sous un jour ouvré.", en: "Reply within one business day." })} to="/devis" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tiroir mobile */}
      <div className={`fixed inset-x-0 bottom-0 top-[68px] z-40 overflow-y-auto bg-white transition-all duration-300 lg:hidden ${mobile ? "visible translate-x-0 opacity-100" : "invisible translate-x-4 opacity-0"}`}>
        <nav className="mx-auto max-w-xl px-4 py-4" aria-label={tr({ fr: "Navigation mobile", en: "Mobile navigation" })}>
          {(
            [
              ["services", T.services, SERVICES.map((s) => ({ to: `/services/${s.slug}`, label: tr(s.title) }))],
              ["solutions", T.solutions, [{ to: "/solutions", label: "SCHEMACKOZO OS" }, { to: "/tarifs", label: tr({ fr: "Tarifs", en: "Pricing" }) }]],
              ["ressources", T.resources, [{ to: "/ressources", label: tr({ fr: "FAQ, glossaire, méthode", en: "FAQ, glossary, method" }) }, { to: "/cartographie/methodologie", label: tr({ fr: "Méthodologie des risques", en: "Risk methodology" }) }]],
              ["entreprise", T.company, [{ to: "/a-propos", label: tr({ fr: "À propos", en: "About" }) }, { to: "/carrieres", label: tr({ fr: "Carrières", en: "Careers" }) }, { to: "/contact", label: "Contact" }]],
            ] as [Exclude<MenuId, null>, string, { to: string; label: string }[]][]
          ).map(([id, label, items]) => (
            <div key={id} className="border-b border-trait">
              <button type="button" aria-expanded={mobileSection === id} onClick={() => setMobileSection(mobileSection === id ? null : id)} className="flex min-h-[52px] w-full items-center justify-between text-left text-[17px] font-semibold text-encre-900">
                {label}
                <i className={`ri-arrow-down-s-line text-xl transition-transform ${mobileSection === id ? "rotate-180" : ""}`} aria-hidden />
              </button>
              {mobileSection === id && (
                <ul className="pb-3">
                  {items.map((it) => (
                    <li key={it.to}><Link to={it.to} className="flex min-h-[44px] items-center rounded-lg px-3 text-encre-700 hover:bg-azur-50">{it.label}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <Link to="/cartographie" className="flex min-h-[52px] items-center justify-between border-b border-trait text-[17px] font-semibold text-encre-900">
            <span>{T.risk}</span><Badge>{tr({ fr: "Nouveau", en: "New" })}</Badge>
          </Link>
          <Link to="/realisations" className="flex min-h-[52px] items-center border-b border-trait text-[17px] font-semibold text-encre-900">{T.work}</Link>

          <div className="mt-6 grid gap-3">
            <Btn to="/devis" size="lg" arrow className="w-full">{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn>
            <Btn to={isAuthenticated ? dash : "/login"} variant="secondary" size="lg" className="w-full">{isAuthenticated ? tr({ fr: "Mon espace", en: "My space" }) : tr({ fr: "Espace client", en: "Client area" })}</Btn>
          </div>
          <div className="mt-6 flex items-center justify-between rounded-xl bg-brume p-3 text-sm text-encre-700">
            <span>{tr({ fr: "Langue", en: "Language" })}</span>
            <div className="flex gap-1" role="group">
              {(["fr", "en"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={`min-h-[36px] rounded-md px-3 text-xs font-bold uppercase ${lang === l ? "bg-azur-600 text-white" : "bg-white text-encre-700"}`}>{l}</button>
              ))}
            </div>
          </div>
          <p className="mt-6 text-sm text-encre-500">{CONTACT.email} · {tr(CONTACT.city)}</p>
        </nav>
      </div>
    </header>
  );
}

function MenuItem({ to, icon, title, text }: { to: string; icon: string; title: string; text: string }) {
  return (
    <Link to={to} className="group flex gap-4 rounded-xl p-3 hover:bg-azur-50">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-azur-100 text-azur-700"><i className={`${icon} text-xl`} aria-hidden /></span>
      <span>
        <span className="block font-semibold text-encre-900 group-hover:text-azur-700">{title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-encre-500">{text}</span>
      </span>
    </Link>
  );
}

function MenuFeature({ image, title, text, to }: { image: string; title: string; text: string; to: string }) {
  return (
    <Link to={to} className="group relative col-span-4 block overflow-hidden rounded-2xl">
      <img src={img(image, true)} alt="" className="h-full min-h-[200px] w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
      <span className="absolute inset-0 bg-gradient-to-t from-nuit-900/90 via-nuit-900/30 to-transparent" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 p-5 text-white">
        <span className="block font-manrope text-lg font-extrabold">{title}</span>
        <span className="mt-1 block text-sm text-slate-200">{text}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-ciel">{useSite().lang === "fr" ? "Découvrir" : "Discover"} <i className="ri-arrow-right-line" aria-hidden /></span>
      </span>
    </Link>
  );
}
