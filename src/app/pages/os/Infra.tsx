import { useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, Drawer, Empty, FormModal, IconButton, PageHeader, Pill, Stat, StatusPill, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";
import { Sparkline } from "../../charts";

export default function OsInfra() {
  const { t } = useT();
  const f = useFmt();
  const st = useFetch<any[]>("/os/services");
  const team = useFetch<any[]>("/users/team");
  const { run, busy } = useAction();
  const { confirm, node } = useConfirm();
  const [modal, setModal] = useState<{ open: boolean; item?: any }>({ open: false });
  const [hist, setHist] = useState<any>(null);
  const checks = useFetch<any[]>(hist ? `/os/services/${hist.id}/checks` : null);
  const check = async (id: string) => { if (await run(() => api.post(`/os/services/${id}/check`, {}))) st.reload(); };
  const all = async () => { for (const s of (st.data ?? []).filter((x) => x.url)) await run(() => api.post(`/os/services/${s.id}/check`, {})); st.reload(); };
  return (
    <>
      <PageHeader title="Infrastructure" sub={t("Surveillance des services et environnements.", "Service and environment monitoring.")}
        actions={<><Button variant="secondary" icon="ri-refresh-line" disabled={busy} onClick={all}>{t("Tout vérifier", "Check all")}</Button><Button icon="ri-add-line" onClick={() => setModal({ open: true })}>{t("Nouveau service", "New service")}</Button></>} />
      <Async state={st}>{(rows) => {
        const n = (s: string) => rows.filter((r) => r.status === s).length;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-4"><Stat label={t("Opérationnels", "Operational")} value={n("up")} icon="ri-checkbox-circle-line" tone="vert" /><Stat label={t("Dégradés", "Degraded")} value={n("degraded")} icon="ri-error-warning-line" tone="ambre" /><Stat label={t("Hors service", "Down")} value={n("down")} icon="ri-close-circle-line" tone="rouge" /><Stat label={t("Non vérifiés", "Unchecked")} value={n("unknown")} icon="ri-question-line" tone="gris" /></div>
            {rows.length === 0 ? <Card><Empty icon="ri-server-line" title={t("Aucun service", "No services")} text={t("Ajoutez vos sites et API pour suivre leur disponibilité.", "Add your sites and APIs to track availability.")} /></Card> : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.map((s) => (
                <Card key={s.id}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h2 className="truncate font-manrope font-extrabold text-encre-900">{s.name}</h2>{s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-azur-600 hover:underline">{s.url}</a>}</div><StatusPill value={s.status} /></div>
                  <div className="mt-3 flex flex-wrap gap-2"><Pill tone={s.environment === "production" ? "rouge" : "azur"}>{s.environment}</Pill><Pill>{s.kind}</Pill>{s.latency_ms != null && <Pill tone="vert">{s.latency_ms} ms</Pill>}</div>
                  <p className="mt-3 text-xs text-encre-500">{s.last_checked_at ? `${t("Vérifié", "Checked")} ${f.ago(s.last_checked_at)}` : t("Jamais vérifié", "Never checked")}</p>
                  <div className="mt-3 flex justify-end gap-1">{s.url && <IconButton icon="ri-pulse-line" label={t("Vérifier maintenant", "Check now")} onClick={() => check(s.id)} />}<IconButton icon="ri-history-line" label={t("Historique", "History")} onClick={() => setHist(s)} /><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setModal({ open: true, item: s })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer ce service ?", "Delete this service?"))) { if (await run(() => api.delete(`/os/services/${s.id}`))) st.reload(); } }} /></div></Card>))}</div>)}
          </div>);
      }}</Async>
      <FormModal open={modal.open} onClose={() => setModal({ open: false })} title={modal.item ? t("Modifier le service", "Edit service") : t("Nouveau service", "New service")} initial={modal.item ?? { kind: "web", environment: "production" }}
        fields={[{ name: "name", label: t("Nom", "Name"), required: true }, { name: "url", label: "URL", type: "url", hint: t("Vérifiée par une requête HTTP GET. Les adresses privées sont refusées.", "Checked with an HTTP GET. Private addresses are refused.") }, { name: "kind", label: "Type", type: "select", required: true, options: ["web", "api", "database", "server", "other"].map((v) => ({ value: v, label: v })) }, { name: "environment", label: t("Environnement", "Environment"), type: "select", required: true, options: ["production", "staging", "development"].map((v) => ({ value: v, label: v })) }, { name: "owner_id", label: t("Responsable", "Owner"), type: "select", options: (team.data ?? []).map((u) => ({ value: u.id, label: u.full_name })) }, { name: "notes", label: "Notes" }]}
        onSubmit={async (v) => { const b = { ...v, url: v.url || "", owner_id: v.owner_id || null, notes: v.notes || undefined }; const ok = await run(() => (modal.item ? api.patch(`/os/services/${modal.item.id}`, b) : api.post("/os/services", b)), t("Service enregistré", "Service saved")); if (ok) st.reload(); return !!ok; }} />
      <Drawer open={!!hist} onClose={() => setHist(null)} title={`${t("Historique", "History")} — ${hist?.name ?? ""}`}>
        <Async state={checks}>{(rows) => rows.length === 0 ? <Empty icon="ri-history-line" title={t("Aucune vérification", "No checks")} /> : (
          <div className="space-y-4"><Sparkline values={rows.slice().reverse().map((r) => r.latency_ms ?? 0)} height={60} />
            <ul className="divide-y divide-trait">{rows.map((r) => <li key={r.id} className="flex items-center justify-between py-2 text-sm"><span>{f.dateTime(r.checked_at)}</span><span className="flex items-center gap-2"><span className="text-xs text-encre-500">{r.status_code ?? ""} {r.latency_ms != null ? `· ${r.latency_ms} ms` : ""}</span><StatusPill value={r.status} /></span></li>)}</ul></div>)}</Async>
      </Drawer>
      {node}
    </>
  );
}
