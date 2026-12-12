import { FormEvent, useState } from "react";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container } from "../ui";
import { SERVICES } from "../content";
import PageHero from "./PageHero";
import { Feedback, Field, fieldCls, useLead } from "./Forms";

const BUDGETS = ["100K - 250K FCFA", "250K - 500K FCFA", "500K - 1M FCFA", "1M+ FCFA"];
const DEADLINES = [
  { id: "1m", fr: "Moins d'un mois", en: "Under a month" },
  { id: "3m", fr: "1 à 3 mois", en: "1 to 3 months" },
  { id: "6m", fr: "3 à 6 mois", en: "3 to 6 months" },
  { id: "flex", fr: "Flexible", en: "Flexible" },
];

export default function Quote() {
  const { tr, lang } = useSite();
  usePageMeta(tr({ fr: "Demander un devis", en: "Request a quote" }));
  const { state, send } = useLead();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ services: [] as string[], message: "", budget: "", deadline: "", name: "", email: "", phone: "", company: "", consent: false, website: "" });
  const steps = [tr({ fr: "Besoin", en: "Need" }), tr({ fr: "Budget", en: "Budget" }), tr({ fr: "Délai", en: "Timing" }), tr({ fr: "Contact", en: "Contact" })];

  const toggle = (s: string) => setD({ ...d, services: d.services.includes(s) ? d.services.filter((x) => x !== s) : [...d.services, s] });
  const canNext = [d.services.length > 0 && d.message.trim().length > 9, !!d.budget, !!d.deadline, true][step];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (d.website || !d.consent) return;
    const dl = DEADLINES.find((x) => x.id === d.deadline);
    const ok = await send({
      name: d.name, email: d.email, phone: d.phone || undefined, company: d.company || undefined,
      service_interest: d.services.join(", "), budget: d.budget,
      message: `${d.message}\n\nDélai souhaité : ${dl?.fr ?? ""}`,
    });
    if (ok) setStep(4);
  };

  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Devis", en: "Quote" }) }]} eyebrow={tr({ fr: "Devis", en: "Quote" })} title={tr({ fr: "Décrivez votre projet en quatre étapes", en: "Describe your project in four steps" })} lead={tr({ fr: "Quelques minutes suffisent. Nous revenons vers vous avec une première analyse, sans engagement.", en: "A few minutes is enough. We come back with a first analysis, no commitment." })} />
      <section className="py-14">
        <Container className="max-w-3xl">
          {step < 4 && (
            <ol className="mb-8 flex items-center gap-2" aria-label={tr({ fr: "Progression", en: "Progress" })}>
              {steps.map((s, i) => (
                <li key={s} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i <= step ? "bg-azur-600 text-white" : "bg-azur-100 text-azur-800"}`}>{i < step ? <i className="ri-check-line" aria-hidden /> : i + 1}</span>
                  <span className={`hidden text-sm font-semibold sm:inline ${i === step ? "text-encre-900" : "text-encre-500"}`}>{s}</span>
                  {i < steps.length - 1 && <span className={`h-0.5 flex-1 ${i < step ? "bg-azur-600" : "bg-trait"}`} aria-hidden />}
                </li>
              ))}
            </ol>
          )}
          <form onSubmit={submit} className="rounded-3xl border border-trait bg-white p-6 shadow-n2 sm:p-8">
            {step === 0 && (
              <fieldset>
                <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "De quoi avez-vous besoin ?", en: "What do you need?" })}</legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {SERVICES.map((s) => (
                    <label key={s.slug} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${d.services.includes(s.title.fr) ? "border-azur-600 bg-azur-50" : "border-trait hover:border-azur-500"}`}>
                      <input type="checkbox" className="h-4 w-4 accent-azur-600" checked={d.services.includes(s.title.fr)} onChange={() => toggle(s.title.fr)} />
                      <i className={`${s.icon} text-xl text-azur-600`} aria-hidden /><span className="text-sm font-semibold text-encre-900">{tr(s.title)}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-5"><Field label={tr({ fr: "Décrivez votre besoin (10 caractères minimum)", en: "Describe your need (10 characters minimum)" })}><textarea rows={5} className={fieldCls} value={d.message} onChange={(e) => setD({ ...d, message: e.target.value })} /></Field></div>
              </fieldset>
            )}
            {step === 1 && (
              <fieldset>
                <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Quel budget indicatif ?", en: "What indicative budget?" })}</legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">{BUDGETS.map((b) => <label key={b} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${d.budget === b ? "border-azur-600 bg-azur-50" : "border-trait hover:border-azur-500"}`}><input type="radio" name="budget" className="accent-azur-600" checked={d.budget === b} onChange={() => setD({ ...d, budget: b })} /><span className="font-semibold text-encre-900">{lang === "en" ? b.replace("FCFA", "XAF") : b}</span></label>)}</div>
                <p className="mt-4 text-sm text-encre-500">{tr({ fr: "Les fourchettes sont indicatives : le devis ferme dépend du périmètre.", en: "Ranges are indicative: the firm quote depends on scope." })}</p>
              </fieldset>
            )}
            {step === 2 && (
              <fieldset>
                <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Pour quand ?", en: "By when?" })}</legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">{DEADLINES.map((x) => <label key={x.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${d.deadline === x.id ? "border-azur-600 bg-azur-50" : "border-trait hover:border-azur-500"}`}><input type="radio" name="deadline" className="accent-azur-600" checked={d.deadline === x.id} onChange={() => setD({ ...d, deadline: x.id })} /><span className="font-semibold text-encre-900">{tr({ fr: x.fr, en: x.en })}</span></label>)}</div>
              </fieldset>
            )}
            {step === 3 && (
              <fieldset>
                <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Comment vous joindre ?", en: "How can we reach you?" })}</legend>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field label={tr({ fr: "Nom complet", en: "Full name" })}><input required className={fieldCls} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} autoComplete="name" /></Field>
                  <Field label={tr({ fr: "E-mail professionnel", en: "Work email" })}><input required type="email" className={fieldCls} value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} autoComplete="email" /></Field>
                  <Field label={tr({ fr: "Téléphone", en: "Phone" })}><input type="tel" placeholder="+237 6XX XX XX XX" className={fieldCls} value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} /></Field>
                  <Field label={tr({ fr: "Organisation", en: "Organization" })}><input className={fieldCls} value={d.company} onChange={(e) => setD({ ...d, company: e.target.value })} /></Field>
                </div>
                <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={d.website} onChange={(e) => setD({ ...d, website: e.target.value })} />
                <label className="mt-5 flex items-start gap-3 text-sm text-encre-700"><input type="checkbox" required checked={d.consent} onChange={(e) => setD({ ...d, consent: e.target.checked })} className="mt-1 h-4 w-4 accent-azur-600" />{tr({ fr: "J'accepte d'être recontacté au sujet de ma demande.", en: "I agree to be contacted about my request." })}</label>
                <div className="mt-4"><Feedback state={state} /></div>
              </fieldset>
            )}
            {step === 4 && (
              <div className="py-8 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700"><i className="ri-check-line" aria-hidden /></span>
                <h2 className="mt-5 font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Demande envoyée", en: "Request sent" })}</h2>
                <p className="mt-2 text-encre-700">{tr({ fr: "Nous revenons vers vous sous un jour ouvré avec une première analyse.", en: "We will reply within one business day with a first analysis." })}</p>
                <div className="mt-6 flex justify-center gap-3"><Btn to="/" variant="secondary">{tr({ fr: "Accueil", en: "Home" })}</Btn><Btn to="/cartographie" arrow>{tr({ fr: "Évaluer mes risques", en: "Assess my risks" })}</Btn></div>
              </div>
            )}
            {step < 4 && (
              <div className="mt-8 flex items-center justify-between">
                <Btn type="button" variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>{tr({ fr: "Précédent", en: "Back" })}</Btn>
                {step < 3 ? <Btn type="button" arrow onClick={() => canNext && setStep(step + 1)} disabled={!canNext}>{tr({ fr: "Suivant", en: "Next" })}</Btn> : <Btn type="submit" disabled={state === "loading"} arrow>{state === "loading" ? "…" : tr({ fr: "Envoyer ma demande", en: "Send my request" })}</Btn>}
              </div>
            )}
          </form>
        </Container>
      </section>
    </>
  );
}
