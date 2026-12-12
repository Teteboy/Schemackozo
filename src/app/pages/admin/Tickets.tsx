import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Async, Card, DataTable, Empty, PageHeader, SearchBox, SelectBox, Stat, StatusPill, useFetch, useFmt, useT } from "../../kit";
import { TicketThread } from "../../shared";

export function AdminTickets() {
  const { t } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const st = useFetch<any[]>("/tickets");
  const clients = useFetch<any[]>("/clients");
  const team = useFetch<any[]>("/users/team");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [mine, setMine] = useState("");
  const all = st.data ?? [];
  const cname = (id: string) => clients.data?.find((c) => c.id === id)?.company_name ?? "—";
  const rows = all.filter((x) => (!q || `${x.subject} ${cname(x.client_id)}`.toLowerCase().includes(q.toLowerCase())) && (!status || x.status === status) && (!priority || x.priority === priority) && (!mine || x.assigned_to === mine));
  const rank: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
  return (
    <>
      <PageHeader title={t("Support", "Support")} sub={t("Tickets des clients, par priorité et par responsable.", "Client tickets by priority and owner.")} />
      <div className="mb-5 grid gap-4 sm:grid-cols-4">
        <Stat label={t("Ouverts", "Open")} value={all.filter((x) => x.status === "open").length} icon="ri-inbox-line" />
        <Stat label={t("En cours", "In progress")} value={all.filter((x) => x.status === "in_progress").length} icon="ri-loader-4-line" tone="ambre" />
        <Stat label={t("Urgents", "Urgent")} value={all.filter((x) => x.priority === "urgent" && x.status !== "closed" && x.status !== "resolved").length} icon="ri-alarm-warning-line" tone="rouge" />
        <Stat label={t("Résolus", "Resolved")} value={all.filter((x) => x.status === "resolved" || x.status === "closed").length} icon="ri-check-double-line" tone="vert" />
      </div>
      <div className="mb-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} />
        <SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["open", "in_progress", "resolved", "closed"].map((s) => ({ value: s, label: s }))]} />
        <SelectBox label={t("Priorité", "Priority")} value={priority} onChange={setPriority} options={[{ value: "", label: t("Toutes priorités", "All priorities") }, ...["urgent", "high", "medium", "low"].map((s) => ({ value: s, label: s }))]} />
        <SelectBox label={t("Responsable", "Owner")} value={mine} onChange={setMine} options={[{ value: "", label: t("Tous les responsables", "All owners") }, ...(team.data ?? []).map((u) => ({ value: u.id, label: u.full_name }))]} /></div>
      <Card pad={false}><Async state={st}>{() => <DataTable rows={rows} onRowClick={(r) => nav(`/admin/tickets/${r.id}`)} columns={[
        { key: "subject", header: t("Sujet", "Subject"), sort: (r) => r.subject, render: (r) => <span className="font-semibold text-encre-900">{r.subject}</span> },
        { key: "client", header: "Client", render: (r) => cname(r.client_id) },
        { key: "priority", header: t("Priorité", "Priority"), sort: (r) => rank[r.priority], render: (r) => <StatusPill value={r.priority} /> },
        { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
        { key: "owner", header: t("Responsable", "Owner"), render: (r) => team.data?.find((u) => u.id === r.assigned_to)?.full_name ?? "—" },
        { key: "created_at", header: "Date", sort: (r) => r.created_at, render: (r) => f.ago(r.created_at) },
      ]} empty={<Empty icon="ri-customer-service-2-line" title={t("Aucun ticket", "No tickets")} />} />}</Async></Card>
    </>
  );
}
export function AdminTicketDetail() {
  const { id } = useParams();
  const { t } = useT();
  return (<><PageHeader back={{ to: "/admin/tickets", label: t("Support", "Support") }} title={t("Ticket", "Ticket")} /><TicketThread id={id!} staff backTo="/admin/tickets" /></>);
}
