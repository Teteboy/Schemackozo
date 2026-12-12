import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/services/api";
import { useSite } from "./lang";
import { CONTACT, FRAMEWORKS, LOGO, SERVICES, img } from "./content";
import { Btn, Container } from "./ui";

export default function SiteFooter() {
  const { tr, lang, setLang } = useSite();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");

  const subscribe = async (e: FormEvent) => {
    e.preventDefault();
    setState("loading");
    try {
      await api.post("/newsletter", { email, lang });
      setState("ok");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  const cols: { title: string; links: { to: string; label: string }[] }[] = [
    { title: tr({ fr: "Services", en: "Services" }), links: SERVICES.map((s) => ({ to: `/services/${s.slug}`, label: tr(s.title) })) },
    {
      title: tr({ fr: "Solutions", en: "Solutions" }),
      links: [
        { to: "/solutions", label: "SCHEMACKOZO OS" },
        { to: "/cartographie", label: tr({ fr: "Cartographie des risques", en: "Risk mapping" }) },
        { to: "/cartographie/evaluation", label: tr({ fr: "Auto-évaluation", en: "Self-assessment" }) },
        { to: "/tarifs", label: tr({ fr: "Tarifs", en: "Pricing" }) },
        { to: "/login", label: tr({ fr: "Espace client", en: "Client area" }) },
      ],
    },
    {
      title: tr({ fr: "Entreprise", en: "Company" }),
      links: [
        { to: "/a-propos", label: tr({ fr: "À propos", en: "About" }) },
        { to: "/realisations", label: tr({ fr: "Réalisations", en: "Our work" }) },
        { to: "/carrieres", label: tr({ fr: "Carrières", en: "Careers" }) },
        { to: "/ressources", label: tr({ fr: "Ressources et FAQ", en: "Resources and FAQ" }) },
        { to: "/contact", label: "Contact" },
      ],
    },
  ];

  return (
    <footer className="mt-24">
      {/* Bandeau d'appel à l'action avec photo réelle */}
      <section className="relative isolate overflow-hidden bg-nuit-900">
        <img src={img("office")} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" loading="lazy" />
        <Container className="py-16 sm:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-ciel">{tr({ fr: "Prochaine étape", en: "Next step" })}</p>
              <h2 className="mt-3 font-manrope text-[32px] font-extrabold leading-tight text-white sm:text-[40px]">
                {tr({ fr: "Parlons de votre projet", en: "Let's talk about your project" })}
              </h2>
              <p className="mt-3 max-w-xl text-lg text-slate-300">
                {tr({ fr: "Décrivez votre besoin : nous revenons vers vous sous un jour ouvré avec une première analyse.", en: "Describe your need: we come back within one business day with a first analysis." })}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Btn to="/devis" size="lg" variant="light" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn>
              <Btn to="/cartographie/evaluation" size="lg" variant="secondary" className="!border-white/30 !bg-transparent !text-white hover:!bg-white/10">{tr({ fr: "Évaluer mes risques", en: "Assess my risks" })}</Btn>
            </div>
          </div>
        </Container>
      </section>

      <div className="bg-nuit-800 text-slate-300">
        <Container className="grid gap-10 py-14 lg:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div>
            <span className="inline-flex rounded-xl bg-white p-2"><img src={LOGO} alt="SCHEMACKOZO" className="h-14 w-auto" /></span>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              {tr({ fr: "Génie logiciel, IA, automatisation et cybersécurité. Des systèmes numériques solides pour les organisations qui comptent.", en: "Software engineering, AI, automation and cybersecurity. Solid digital systems for organizations that matter." })}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              <li className="flex gap-2"><i className="ri-map-pin-2-line text-ciel" aria-hidden />{tr(CONTACT.city)}</li>
              <li className="flex gap-2"><i className="ri-time-line text-ciel" aria-hidden />{tr(CONTACT.hours)}</li>
              <li><a href={`mailto:${CONTACT.email}`} className="flex gap-2 hover:text-white"><i className="ri-mail-line text-ciel" aria-hidden />{CONTACT.email}</a></li>
            </ul>
            <div className="mt-5 flex gap-2">
              {CONTACT.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-lg hover:border-ciel hover:text-white">
                  <i className={s.icon} aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h3 className="font-manrope text-sm font-extrabold uppercase tracking-wider text-white">{c.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {c.links.map((l) => (
                  <li key={l.to}><Link to={l.to} className="hover:text-white">{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </Container>

        {/* Lettre d'information */}
        <div className="border-y border-white/10">
          <Container className="grid items-center gap-6 py-8 lg:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-manrope text-lg font-extrabold text-white">{tr({ fr: "La lettre SCHEMACKOZO", en: "The SCHEMACKOZO newsletter" })}</h3>
              <p className="mt-1 text-sm">{tr({ fr: "Un message par mois : sécurité, IA et bonnes pratiques. Désinscription en un clic.", en: "One message a month: security, AI and best practices. Unsubscribe in one click." })}</p>
            </div>
            <form onSubmit={subscribe} className="flex w-full max-w-md gap-2" noValidate>
              <label htmlFor="nl-email" className="sr-only">{tr({ fr: "Adresse e-mail", en: "Email address" })}</label>
              <input
                id="nl-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tr({ fr: "Votre e-mail professionnel", en: "Your work email" })}
                className="h-11 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/5 px-4 text-sm text-white placeholder:text-slate-400 focus:border-ciel focus:outline-none"
              />
              <Btn type="submit" disabled={state === "loading"}>{state === "loading" ? "…" : tr({ fr: "S'abonner", en: "Subscribe" })}</Btn>
            </form>
          </Container>
          {(state === "ok" || state === "error") && (
            <Container className="pb-5">
              <p role="status" className={`text-sm ${state === "ok" ? "text-emerald-300" : "text-red-300"}`}>
                {state === "ok" ? tr({ fr: "Merci, vous êtes inscrit.", en: "Thank you, you are subscribed." }) : tr({ fr: "Inscription impossible pour le moment. Réessayez plus tard.", en: "Could not subscribe right now. Please try again later." })}
              </p>
            </Container>
          )}
        </div>

        <Container className="flex flex-wrap items-center gap-x-6 gap-y-2 py-5 text-xs text-slate-400">
          <span className="font-mono uppercase tracking-wider text-slate-500">{tr({ fr: "Référentiels suivis", en: "Frameworks followed" })}</span>
          {FRAMEWORKS.map((f) => <span key={f} className="rounded border border-white/10 px-2 py-0.5">{f}</span>)}
        </Container>

        <div className="border-t border-white/10">
          <Container className="flex flex-col items-start justify-between gap-3 py-5 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} SCHEMACKOZO. {tr({ fr: "Tous droits réservés.", en: "All rights reserved." })}</p>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <li><Link to="/mentions-legales" className="hover:text-white">{tr({ fr: "Mentions légales", en: "Legal notice" })}</Link></li>
              <li><Link to="/confidentialite" className="hover:text-white">{tr({ fr: "Confidentialité", en: "Privacy" })}</Link></li>
              <li><Link to="/conditions" className="hover:text-white">{tr({ fr: "Conditions d'utilisation", en: "Terms of use" })}</Link></li>
              <li>
                <span role="group" aria-label={tr({ fr: "Langue", en: "Language" })} className="inline-flex gap-1">
                  {(["fr", "en"] as const).map((l) => (
                    <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={`rounded px-2 py-0.5 font-bold uppercase ${lang === l ? "bg-white text-nuit-900" : "hover:text-white"}`}>{l}</button>
                  ))}
                </span>
              </li>
              <li>{tr({ fr: "Photographies : Unsplash", en: "Photography: Unsplash" })}</li>
            </ul>
          </Container>
        </div>
      </div>
    </footer>
  );
}
