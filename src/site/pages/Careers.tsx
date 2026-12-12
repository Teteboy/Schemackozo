import { FormEvent, useState } from "react";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Container, Photo, SectionHead } from "../ui";
import { img } from "../content";
import PageHero from "./PageHero";
import { Feedback, Field, SubmitBtn, fieldCls, useLead } from "./Forms";

const PROFILES = [
  { icon: "ri-code-s-slash-line", fr: "Ingénieurs logiciel", en: "Software engineers", fd: "React, Node.js, PostgreSQL, mobile.", ed: "React, Node.js, PostgreSQL, mobile." },
  { icon: "ri-shield-keyhole-line", fr: "Analystes sécurité", en: "Security analysts", fd: "Audit, tests d'intrusion, gestion des risques.", ed: "Audit, penetration testing, risk management." },
  { icon: "ri-pencil-ruler-2-line", fr: "Designers produit", en: "Product designers", fd: "Interfaces, systèmes de design, recherche utilisateur.", ed: "Interfaces, design systems, user research." },
  { icon: "ri-server-line", fr: "Ingénieurs infrastructure", en: "Infrastructure engineers", fd: "Cloud, conteneurs, supervision.", ed: "Cloud, containers, monitoring." },
];

export default function Careers() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Carrières", en: "Careers" }));
  const { state, send } = useLead();
  const [f, setF] = useState({ name: "", email: "", profile: "", link: "", message: "", consent: false, website: "" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.website || !f.consent) return;
    const ok = await send({ name: f.name, email: f.email, service_interest: `Candidature spontanée : ${f.profile}`, message: `${f.message}\n\nLien (portfolio, GitHub, CV) : ${f.link}` });
    if (ok) setF({ name: "", email: "", profile: "", link: "", message: "", consent: false, website: "" });
  };

  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Carrières", en: "Careers" }) }]} eyebrow={tr({ fr: "Carrières", en: "Careers" })} title={tr({ fr: "Construisons ensemble des systèmes qui comptent", en: "Let's build systems that matter, together" })} lead={tr({ fr: "Pas d'offre ouverte listée pour l'instant : les candidatures spontanées sont étudiées en continu.", en: "No open position listed for now: spontaneous applications are reviewed continuously." })} image={{ src: img("meeting"), alt: tr({ fr: "Personnes en discussion autour d'un ordinateur portable", en: "People discussing around a laptop" }) }} />
      <section className="py-16"><Container>
        <SectionHead title={tr({ fr: "Profils que nous recherchons", en: "Profiles we look for" })} />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{PROFILES.map((p) => <div key={p.fr} className="rounded-2xl border border-trait p-6"><i className={`${p.icon} text-3xl text-azur-600`} aria-hidden /><h3 className="mt-3 font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: p.fr, en: p.en })}</h3><p className="mt-1 text-sm text-encre-500">{tr({ fr: p.fd, en: p.ed })}</p></div>)}</div>
      </Container></section>
      <section className="bg-brume py-16"><Container className="grid gap-10 lg:grid-cols-2">
        <div><SectionHead eyebrow={tr({ fr: "Candidature spontanée", en: "Spontaneous application" })} title={tr({ fr: "Présentez-vous", en: "Introduce yourself" })} lead={tr({ fr: "Indiquez votre profil et un lien vers votre travail. Nous répondons à toutes les candidatures.", en: "Tell us your profile and a link to your work. We reply to every application." })} /><div className="mt-8"><Photo src={img("coding-team")} small={img("coding-team", true)} alt={tr({ fr: "Équipe de développeurs en réunion de travail", en: "Developers in a working session" })} ratio="aspect-[16/10]" /></div></div>
        <form onSubmit={submit} className="rounded-3xl border border-trait bg-white p-6 shadow-n2 sm:p-8">
          <div className="grid gap-5">
            <Field label={tr({ fr: "Nom complet", en: "Full name" })}><input required className={fieldCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></Field>
            <Field label="E-mail"><input required type="email" className={fieldCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
            <Field label={tr({ fr: "Profil", en: "Profile" })}><select required className={fieldCls} value={f.profile} onChange={(e) => setF({ ...f, profile: e.target.value })}><option value="">{tr({ fr: "Choisir", en: "Choose" })}</option>{PROFILES.map((p) => <option key={p.fr} value={p.fr}>{tr({ fr: p.fr, en: p.en })}</option>)}</select></Field>
            <Field label={tr({ fr: "Lien (portfolio, GitHub, CV en ligne)", en: "Link (portfolio, GitHub, online CV)" })}><input type="url" className={fieldCls} value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="https://" /></Field>
            <Field label={tr({ fr: "Message", en: "Message" })}><textarea required rows={4} className={fieldCls} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
            <label className="flex items-start gap-3 text-sm text-encre-700"><input type="checkbox" required checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} className="mt-1 h-4 w-4 accent-azur-600" />{tr({ fr: "J'accepte que ma candidature soit conservée pour étude.", en: "I agree my application is kept for review." })}</label>
            <SubmitBtn loading={state === "loading"}>{tr({ fr: "Envoyer ma candidature", en: "Send my application" })}</SubmitBtn>
            <Feedback state={state} />
          </div>
        </form>
      </Container></section>
    </>
  );
}
