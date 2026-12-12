import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Button, Card, DataTable, Empty, FormModal, PageHeader, SearchBox, SelectBox, StatusPill, useAction, useFetch, useFmt, useT, Async } from "../../kit";
import { TicketThread } from "../../shared";

export function PortalTickets() {
  const { t } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/tickets");
  const projects = useFetch<any[]>("/projects");
  const { run } = useAction();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const rows = (st.data ?? []).filter((x) => (!q || x.subject.toLowerCase().includes(q.toLowerCase())) && (!status || x.status === status));
  return (
    <>
      <PageHeader title={t("Support", "Support")} sub={t("Posez une question, signalez un problème ou demandez une évolution.", "Ask a question, report a problem or request a change.")} actions={<Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Nouveau ticket", "New ticket")}</Button>} />
      <div className="mb-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} /><SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["open", "in_progress", "resolved", "closed"].map((s) => ({ value: s, label: s }))]} /></div>
      <Card pad={false}><Async state={st}>{() => (
        <DataTable rows={rows} onRowClick={(r) => nav(`/dashboard/tickets/${r.id}`)} columns={[
          { key: "subject", header: t("Sujet", "Subject"), sort: (r) => r.subject, render: (r) => <span className="font-semibold text-encre-900">{r.subject}</span> },
          { key: "priority", header: t("Priorité", "Priority"), render: (r) => <StatusPill value={r.priority} /> },
          { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
          { key: "created_at", header: t("Créé", "Created"), sort: (r) => r.created_at, render: (r) => f.date(r.created_at) },
        ]} empty={<Empty icon="ri-customer-service-2-line" title={t("Aucun ticket", "No tickets")} action={<Button onClick={() => setOpen(true)}>{t("Ouvrir un ticket", "Open a ticket")}</Button>} />} />
      )}</Async></Card>
      <FormModal open={open} onClose={() => setOpen(false)} title={t("Nouveau ticket", "New ticket")}
        fields={[{ name: "subject", label: t("Sujet", "Subject"), required: true, span: 2 }, { name: "project_id", label: t("Projet concerné", "Related project"), type: "select", options: (projects.data ?? []).map((p) => ({ value: p.id, label: p.title })) }, { name: "priority", label: t("Priorité", "Priority"), type: "select", required: true, options: ["low", "medium", "high", "urgent"].map((x) => ({ value: x, label: x })) }, { name: "message", label: t("Décrivez votre demande", "Describe your request"), type: "textarea", required: true, rows: 6 }]}
        initial={{ priority: "medium" }}
        onSubmit={async (v) => { const body = { ...v, project_id: v.project_id || undefined }; const r = await run<any>(() => api.post("/tickets", body), t("Ticket créé", "Ticket created")); if (r) { st.reload(); nav(`/dashboard/tickets/${r.id}`); } return !!r; }} />
    </>
  );
}

export function PortalTicketDetail() {
  const { id } = useParams();
  const { t } = useT();
  return (<><PageHeader back={{ to: "/dashboard/tickets", label: t("Support", "Support") }} title={t("Ticket", "Ticket")} /><TicketThread id={id!} backTo="/dashboard/tickets" /></>);
}
export { Link };
