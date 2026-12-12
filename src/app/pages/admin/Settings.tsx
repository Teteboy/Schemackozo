import { useEffect, useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, inputCls, PageHeader, Tabs, useAction, useFetch, useT } from "../../kit";

type Sec = "company" | "workspace" | "billing" | "plans" | "notifications";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block text-sm font-semibold text-encre-900">{label}{children}{hint && <span className="mt-1 block text-xs font-normal text-encre-500">{hint}</span>}</label>;
}

export function SettingsEditor({ sections, readOnly }: { sections: Sec[]; readOnly?: boolean }) {
  const { t } = useT();
  const st = useFetch<Record<string, any>>("/os/settings");
  const [tab, setTab] = useState<Sec>(sections[0]);
  const [draft, setDraft] = useState<Record<string, any>>({});
  const { run, busy } = useAction();
  useEffect(() => { if (st.data) setDraft(JSON.parse(JSON.stringify(st.data))); }, [st.data]);
  const labels: Record<Sec, string> = { company: t("Entreprise", "Company"), workspace: t("Espace de travail", "Workspace"), billing: t("Facturation", "Billing"), plans: t("Formules", "Plans"), notifications: "Notifications" };
  const set = (sec: Sec, k: string, v: unknown) => setDraft((d) => ({ ...d, [sec]: { ...d[sec], [k]: v } }));
  const save = async () => { if (await run(() => api.put(`/os/settings/${tab}`, draft[tab]), t("Paramètres enregistrés", "Settings saved"))) st.reload(); };
  const d = draft[tab];
  const text = (sec: Sec, k: string, label: string, type = "text", hint?: string) => <Field label={label} hint={hint}><input disabled={readOnly} type={type} className={inputCls} value={d?.[k] ?? ""} onChange={(e) => set(sec, k, type === "number" ? Number(e.target.value) : e.target.value)} /></Field>;
  return (
    <div className="space-y-5">
      {sections.length > 1 && <Tabs value={tab} onChange={setTab} tabs={sections.map((s) => ({ value: s, label: labels[s] }))} />}
      <Async state={st}>{() => d ? (
        <Card title={labels[tab]}>
          <div className="grid gap-4 sm:grid-cols-2">
            {tab === "company" && <>{text("company", "name", t("Nom", "Name"))}{text("company", "email", "Email", "email")}{text("company", "phone", t("Téléphone", "Phone"))}{text("company", "address", t("Adresse", "Address"))}{text("company", "currency", t("Devise", "Currency"))}{text("company", "timezone", t("Fuseau horaire", "Time zone"))}</>}
            {tab === "workspace" && <>{text("workspace", "work_start", t("Début de journée", "Day start"), "time")}{text("workspace", "work_end", t("Fin de journée", "Day end"), "time")}{text("workspace", "annual_leave_days", t("Jours de congés annuels", "Annual leave days"), "number")}
              <Field label={t("Langue par défaut", "Default language")}><select disabled={readOnly} className={inputCls} value={d.default_language} onChange={(e) => set("workspace", "default_language", e.target.value)}><option value="fr">Français</option><option value="en">English</option></select></Field></>}
            {tab === "billing" && <>{text("billing", "invoice_prefix", t("Préfixe des factures", "Invoice prefix"))}{text("billing", "payment_terms_days", t("Délai de paiement (jours)", "Payment terms (days)"), "number")}{text("billing", "vat_rate", t("TVA (%)", "VAT (%)"), "number")}
              <Field label={t("Moyens de paiement", "Payment methods")} hint={t("Séparés par des virgules", "Comma separated")}><input disabled={readOnly} className={inputCls} value={(d.payment_methods ?? []).join(", ")} onChange={(e) => set("billing", "payment_methods", e.target.value.split(",").map((s) => s.trimStart()))} onBlur={() => set("billing", "payment_methods", (d.payment_methods ?? []).map((s: string) => s.trim()).filter(Boolean))} /></Field></>}
            {tab === "notifications" && (["new_lead", "new_ticket", "invoice_overdue", "weekly_digest"] as const).map((k) => (
              <label key={k} className="flex items-center gap-3 rounded-lg border border-trait p-3 text-sm font-semibold text-encre-900"><input disabled={readOnly} type="checkbox" className="h-4 w-4 accent-azur-600" checked={!!d[k]} onChange={(e) => set("notifications", k, e.target.checked)} />
                {{ new_lead: t("Nouveau prospect", "New lead"), new_ticket: t("Nouveau ticket", "New ticket"), invoice_overdue: t("Facture en retard", "Overdue invoice"), weekly_digest: t("Résumé hebdomadaire", "Weekly digest") }[k]}</label>))}
          </div>
          {tab === "plans" && (
            <div className="space-y-3">
              {(d as any[]).map((p, i) => (
                <div key={i} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input disabled={readOnly} className={inputCls} value={p.name} aria-label={t("Nom", "Name")} onChange={(e) => setDraft((x) => ({ ...x, plans: x.plans.map((q: any, j: number) => (j === i ? { ...q, name: e.target.value } : q)) }))} />
                  <input disabled={readOnly} type="number" className={inputCls} value={p.mrr} aria-label="MRR" onChange={(e) => setDraft((x) => ({ ...x, plans: x.plans.map((q: any, j: number) => (j === i ? { ...q, mrr: Number(e.target.value) } : q)) }))} />
                  {!readOnly && <Button variant="ghost" icon="ri-delete-bin-line" aria-label={t("Retirer", "Remove")} onClick={() => setDraft((x) => ({ ...x, plans: x.plans.filter((_: any, j: number) => j !== i) }))} />}
                </div>))}
              {!readOnly && <Button variant="secondary" icon="ri-add-line" onClick={() => setDraft((x) => ({ ...x, plans: [...x.plans, { id: `plan-${Date.now()}`, name: "", mrr: 0 }] }))}>{t("Ajouter une formule", "Add a plan")}</Button>}
            </div>)}
          {!readOnly && <div className="mt-6 flex justify-end"><Button icon="ri-save-line" onClick={save} disabled={busy}>{t("Enregistrer", "Save")}</Button></div>}
        </Card>) : null}</Async>
    </div>
  );
}
export default function AdminSettings() {
  const { t } = useT();
  return (<><PageHeader title={t("Paramètres", "Settings")} sub={t("Configuration de l'entreprise, de la facturation et des formules.", "Company, billing and plan configuration.")} /><SettingsEditor sections={["company", "workspace", "billing", "plans", "notifications"]} /></>);
}
