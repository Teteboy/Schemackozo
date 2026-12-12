import { useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Empty, FormModal, IconButton, PageHeader, Segmented, Stat, StatusPill, useAction, useConfirm, useFetch, useFmt, useT, STATUS } from "../../kit";
import { useSite } from "@/site/lang";

export default function OsIncidents() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const st = useFetch<any[]>("/os/incidents");
  const services = useFetch<any[]>("/os/services");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [modal, setModal] = useState<{ open: boolean; item?: any }>({ open: false });
  const [flt, setFlt] = useState<"open" | "all">("open");
  const opts = (a: string[]) => a.map((v) => ({ value: v, label: STATUS[v]?.[lang] ?? v }));
  return (
    <>
      <PageHeader title="Incidents" sub={t("Suivi et résolution des incidents de production.", "Tracking and resolving production incidents.")} actions={<Button icon="ri-add-line" onClick={() => setModal({ open: true })}>{t("Déclarer un incident", "Declare an incident")}</Button>} />
      <Async state={st}>{(rows) => {
        const open = rows.filter((r) => r.status !== "resolved");
        const shown = flt === "open" ? open : rows;
        return (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3"><Stat label={t("Incidents ouverts", "Open incidents")} value={open.length} icon="ri-alarm-warning-line" tone={open.length ? "rouge" : "vert"} /><Stat label={t("Critiques", "Critical")} value={open.filter((r) => r.severity === "critical").length} icon="ri-fire-line" tone="rouge" /><Stat label={t("Résolus (total)", "Resolved (total)")} value={rows.length - open.length} icon="ri-checkbox-circle-line" tone="vert" /></div>
            <Segmented value={flt} onChange={setFlt} options={[{ value: "open", label: t("Ouverts", "Open") }, { value: "all", label: t("Tous", "All") }]} />
            <Card pad={false}><DataTable rows={shown} empty={<Empty icon="ri-shield-check-line" title={t("Aucun incident", "No incidents")} />} columns={[
              { key: "t", header: "Incident", render: (r) => <div><div className="font-semibold text-encre-900">{r.title}</div><div className="text-xs text-encre-500">{services.data?.find((s) => s.id === r.service_id)?.name ?? ""}</div></div> },
              { key: "sv", header: t("Gravité", "Severity"), render: (r) => <StatusPill value={r.severity} /> },
              { key: "s", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
              { key: "d", header: t("Début", "Started"), sort: (r) => r.started_at, render: (r) => f.dateTime(r.started_at) },
              { key: "r", header: t("Résolu", "Resolved"), render: (r) => (r.resolved_at ? f.dateTime(r.resolved_at) : "—") },
              { key: "x", header: "", align: "right" as const, render: (r) => <div className="flex justify-end"><IconButton icon="ri-edit-line" label={t("Mettre à jour", "Update")} onClick={() => setModal({ open: true, item: r })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cet incident ?", "Delete this incident?"))) { if (await run(() => api.delete(`/os/incidents/${r.id}`))) st.reload(); } }} /></div> },
            ]} /></Card>
          </div>);
      }}</Async>
      <FormModal open={modal.open} onClose={() => setModal({ open: false })} size="lg" title={modal.item ? t("Mettre à jour l'incident", "Update incident") : t("Déclarer un incident", "Declare an incident")} initial={modal.item ?? { severity: "minor", status: "investigating" }}
        fields={[{ name: "title", label: t("Titre", "Title"), required: true, span: 2 }, { name: "service_id", label: "Service", type: "select", options: (services.data ?? []).map((s) => ({ value: s.id, label: s.name })) }, { name: "severity", label: t("Gravité", "Severity"), type: "select", required: true, options: opts(["minor", "major", "critical"]) }, { name: "status", label: t("Statut", "Status"), type: "select", required: true, options: opts(["investigating", "identified", "monitoring", "resolved"]) }, { name: "summary", label: t("Résumé et actions", "Summary and actions"), type: "textarea", rows: 5 }]}
        onSubmit={async (v) => { const b = { ...v, service_id: v.service_id || null, summary: v.summary || undefined }; const ok = await run(() => (modal.item ? api.patch(`/os/incidents/${modal.item.id}`, b) : api.post("/os/incidents", b)), t("Incident enregistré", "Incident saved")); if (ok) st.reload(); return !!ok; }} />
      {node}
    </>
  );
}
