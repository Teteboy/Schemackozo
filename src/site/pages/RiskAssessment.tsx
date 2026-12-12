import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container } from "../ui";
import { SECTORS } from "../content";
import { useQuestionnaire } from "../useApi";
import { Field, fieldCls } from "./Forms";
import PageHero from "./PageHero";

const SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"];

export default function RiskAssessment() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Auto-évaluation des risques", en: "Risk self-assessment" }));
  const nav = useNavigate();
  const { data: q, loading, error, reload } = useQuestionnaire();
  const [step, setStep] = useState(0);
  const [sector, setSector] = useState("");
  const [size, setSize] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [contact, setContact] = useState({ name: "", email: "", organization: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);

  if (loading) return <Container className="py-32"><p role="status" className="text-encre-500">{tr({ fr: "Chargement du questionnaire…", en: "Loading questionnaire…" })}</p></Container>;
  if (error || !q) return <Container className="py-32"><div role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">{tr({ fr: "Le questionnaire est indisponible.", en: "The questionnaire is unavailable." })} <button className="font-semibold underline" onClick={reload}>{tr({ fr: "Réessayer", en: "Retry" })}</button></div></Container>;

  const total = q.domains.length + 2; // profil + domaines + résultat
  const domain = step >= 1 && step <= q.domains.length ? q.domains[step - 1] : null;
  const qs = domain ? q.questions.filter((x) => x.domain === domain.id) : [];
  const complete = domain ? qs.every((x) => answers[x.id] !== undefined) : step === 0 ? !!sector : true;
  const last = step === total - 1;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setFail(false);
    try {
      const withContact = contact.consent && contact.name && contact.email;
      const r = await api.post("/risks/assessments", { sector, org_size: size || undefined, answers, contact: withContact ? contact : undefined });
      nav(`/cartographie/resultat/${r.data.data.id}`);
    } catch { setFail(true); setBusy(false); }
  };

  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { to: "/cartographie", label: tr({ fr: "Cartographie", en: "Risk map" }) }, { label: tr({ fr: "Évaluation", en: "Assessment" }) }]} eyebrow={tr({ fr: "Auto-évaluation", en: "Self-assessment" })} title={tr({ fr: "Où en est votre organisation ?", en: "Where does your organization stand?" })} lead={tr({ fr: "Seize questions, environ cinq minutes. Aucun compte requis. Vos coordonnées ne sont demandées qu'à la fin et restent facultatives.", en: "Sixteen questions, about five minutes. No account needed. Contact details are only asked at the end and optional." })} />
      <section className="py-12"><Container className="max-w-3xl">
        <div className="mb-6" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label={tr({ fr: "Progression", en: "Progress" })}>
          <div className="flex justify-between font-mono text-xs text-encre-500"><span>{tr({ fr: "Étape", en: "Step" })} {step + 1} / {total}</span><span>{Math.round(((step + 1) / total) * 100)} %</span></div>
          <div className="mt-2 h-2 rounded-full bg-azur-100"><div className="h-2 rounded-full bg-azur-600 transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
        </div>
        <form onSubmit={submit} className="rounded-3xl border border-trait bg-white p-6 shadow-n2 sm:p-8">
          {step === 0 && (
            <fieldset>
              <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Votre secteur d'activité", en: "Your sector" })}</legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">{SECTORS.map((s) => <label key={s.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${sector === s.id ? "border-azur-600 bg-azur-50" : "border-trait hover:border-azur-500"}`}><input type="radio" name="sector" className="accent-azur-600" checked={sector === s.id} onChange={() => setSector(s.id)} /><i className={`${s.icon} text-xl text-azur-600`} aria-hidden /><span className="font-semibold text-encre-900">{tr(s.label)}</span></label>)}</div>
              <div className="mt-5 max-w-xs"><Field label={tr({ fr: "Taille (facultatif)", en: "Size (optional)" })}><select className={fieldCls} value={size} onChange={(e) => setSize(e.target.value)}><option value="">—</option>{SIZES.map((s) => <option key={s}>{s}</option>)}</select></Field></div>
            </fieldset>
          )}
          {domain && (
            <fieldset>
              <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr(domain.label)}</legend>
              <div className="mt-6 space-y-8">{qs.map((x) => (
                <div key={x.id} role="radiogroup" aria-labelledby={`l-${x.id}`}>
                  <p id={`l-${x.id}`} className="font-semibold text-encre-900">{tr(x.text)}</p>
                  <p className="mt-1 text-sm text-encre-500">{tr(x.help)}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-4">{q.answers.map((a, v) => <label key={v} className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-semibold ${answers[x.id] === v ? "border-azur-600 bg-azur-600 text-white" : "border-trait-fort text-encre-700 hover:border-azur-600"}`}><input type="radio" className="sr-only" name={x.id} checked={answers[x.id] === v} onChange={() => setAnswers({ ...answers, [x.id]: v })} />{tr(a)}</label>)}</div>
                </div>))}</div>
            </fieldset>
          )}
          {last && (
            <fieldset>
              <legend className="font-manrope text-xl font-extrabold text-encre-900">{tr({ fr: "Obtenir votre rapport", en: "Get your report" })}</legend>
              <p className="mt-2 text-encre-700">{tr({ fr: "Votre résultat s'affiche immédiatement. Laissez vos coordonnées si vous souhaitez être recontacté par un expert.", en: "Your result is shown immediately. Leave your details if you want an expert to contact you." })}</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field label={tr({ fr: "Nom (facultatif)", en: "Name (optional)" })}><input className={fieldCls} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} autoComplete="name" /></Field>
                <Field label={tr({ fr: "E-mail (facultatif)", en: "Email (optional)" })}><input type="email" className={fieldCls} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} autoComplete="email" /></Field>
                <div className="sm:col-span-2"><Field label={tr({ fr: "Organisation (facultatif)", en: "Organization (optional)" })}><input className={fieldCls} value={contact.organization} onChange={(e) => setContact({ ...contact, organization: e.target.value })} /></Field></div>
              </div>
              <label className="mt-4 flex items-start gap-3 text-sm text-encre-700"><input type="checkbox" className="mt-1 h-4 w-4 accent-azur-600" checked={contact.consent} onChange={(e) => setContact({ ...contact, consent: e.target.checked })} />{tr({ fr: "J'accepte d'être recontacté et que mes coordonnées soient conservées avec mon évaluation.", en: "I agree to be contacted and for my details to be kept with my assessment." })}</label>
              {fail && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">{tr({ fr: "L'envoi a échoué. Réessayez.", en: "Submission failed. Please retry." })}</p>}
            </fieldset>
          )}
          <div className="mt-8 flex items-center justify-between">
            <Btn type="button" variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>{tr({ fr: "Précédent", en: "Back" })}</Btn>
            {last ? <Btn type="submit" size="lg" disabled={busy} arrow>{busy ? "…" : tr({ fr: "Voir mon résultat", en: "See my result" })}</Btn> : <Btn type="button" arrow disabled={!complete} onClick={() => { setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{tr({ fr: "Suivant", en: "Next" })}</Btn>}
          </div>
        </form>
      </Container></section>
    </>
  );
}
