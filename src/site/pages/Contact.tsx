import { FormEvent, useState } from "react";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Accordion, Container } from "../ui";
import { CONTACT, FAQ_GENERAL, SERVICES } from "../content";
import PageHero from "./PageHero";
import { Feedback, Field, SubmitBtn, fieldCls, useLead } from "./Forms";

export default function Contact() {
  const { tr } = useSite();
  usePageMeta("Contact", tr({ fr: "Écrivez à SCHEMACKOZO à Yaoundé.", en: "Write to SCHEMACKOZO in Yaoundé." }));
  const { state, send } = useLead();
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", service: "", message: "", consent: false, website: "" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.website || !f.consent) return;
    const ok = await send({ name: f.name, email: f.email, phone: f.phone || undefined, company: f.company || undefined, service_interest: f.service || undefined, message: f.message });
    if (ok) setF({ name: "", email: "", phone: "", company: "", service: "", message: "", consent: false, website: "" });
  };

  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: "Contact" }]} eyebrow="Contact" title={tr({ fr: "Parlons de votre projet", en: "Let's talk about your project" })} lead={tr({ fr: "Une question, un besoin, une idée ? Écrivez-nous : nous répondons sous un jour ouvré.", en: "A question, a need, an idea? Write to us: we reply within one business day." })} />
      <section className="py-16">
        <Container className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <form onSubmit={submit} className="rounded-3xl border border-trait bg-white p-6 shadow-n2 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={tr({ fr: "Nom complet", en: "Full name" })}><input required className={fieldCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></Field>
              <Field label={tr({ fr: "E-mail professionnel", en: "Work email" })}><input required type="email" className={fieldCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
              <Field label={tr({ fr: "Téléphone", en: "Phone" })}><input type="tel" placeholder="+237 6XX XX XX XX" className={fieldCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></Field>
              <Field label={tr({ fr: "Organisation", en: "Organization" })}><input className={fieldCls} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} autoComplete="organization" /></Field>
              <div className="sm:col-span-2"><Field label={tr({ fr: "Sujet", en: "Subject" })}>
                <select className={fieldCls} value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>
                  <option value="">{tr({ fr: "Choisir un service", en: "Choose a service" })}</option>
                  {SERVICES.map((s) => <option key={s.slug} value={s.title.fr}>{tr(s.title)}</option>)}
                  <option value="Autre">{tr({ fr: "Autre", en: "Other" })}</option>
                </select></Field></div>
              <div className="sm:col-span-2"><Field label="Message"><textarea required rows={6} className={fieldCls} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field></div>
            </div>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
            <label className="mt-5 flex items-start gap-3 text-sm text-encre-700"><input type="checkbox" required checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} className="mt-1 h-4 w-4 accent-azur-600" />{tr({ fr: "J'accepte que mes informations soient utilisées pour répondre à ma demande (voir la politique de confidentialité).", en: "I agree my information is used to answer my request (see the privacy policy)." })}</label>
            <div className="mt-6 flex flex-wrap items-center gap-4"><SubmitBtn loading={state === "loading"}>{tr({ fr: "Envoyer le message", en: "Send message" })}</SubmitBtn></div>
            <div className="mt-4"><Feedback state={state} /></div>
          </form>
          <aside className="space-y-5">
            <div className="rounded-2xl border border-trait p-6">
              <h2 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Coordonnées", en: "Details" })}</h2>
              <ul className="mt-4 space-y-3 text-encre-700">
                <li className="flex gap-3"><i className="ri-mail-line text-azur-600" aria-hidden /><a className="hover:text-azur-700" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
                <li className="flex gap-3"><i className="ri-map-pin-2-line text-azur-600" aria-hidden />{tr(CONTACT.city)}</li>
                <li className="flex gap-3"><i className="ri-time-line text-azur-600" aria-hidden />{tr(CONTACT.hours)}</li>
              </ul>
              <div className="mt-5 flex gap-2">{CONTACT.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-trait text-lg text-encre-700 hover:border-azur-600 hover:text-azur-700"><i className={s.icon} aria-hidden /></a>)}</div>
            </div>
            <div className="rounded-2xl bg-azur-50 p-6"><h2 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: "Ce qui se passe ensuite", en: "What happens next" })}</h2><ol className="mt-3 space-y-2 text-sm text-encre-700"><li>1. {tr({ fr: "Nous lisons votre demande.", en: "We read your request." })}</li><li>2. {tr({ fr: "Un échange de 30 minutes pour cadrer.", en: "A 30-minute call to scope." })}</li><li>3. {tr({ fr: "Une proposition chiffrée.", en: "A priced proposal." })}</li></ol></div>
          </aside>
        </Container>
      </section>
      <section className="bg-brume py-16"><Container className="max-w-3xl"><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Réponses rapides", en: "Quick answers" })}</h2><div className="mt-6"><Accordion items={FAQ_GENERAL.map((q) => ({ q: tr(q.q), a: tr(q.a) }))} /></div></Container></section>
    </>
  );
}
