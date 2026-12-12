import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Dl, Empty, exportCsv, FormModal, PageHeader, Pill, SearchBox, SelectBox, Stat, StatusPill, Tabs, useAction, useConfirm, useFetch, useFmt, useT, Avatar, Progress } from "../../kit";
import { InvoiceModal } from "../../shared";
import { NotesPanel } from "./Leads";

const PLANS = ["starter", "growth", "enterprise"];

export function AdminClients() {
  const { t } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/clients");
  const { run } = useAction();
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const rows = (st.data ?? []).filter((c) => (!q || `${c.company_name} ${c.full_name} ${c.email}`.toLowerCase().includes(q.toLowerCase())) && (!plan || c.plan === plan) && (!status || c.status === status));
  const mrr = (st.data ?? []).filter((c) => c.status === "active").reduce((a, c) => a + c.mrr, 0);
  return (
    <>
      <PageHeader title={t("Clients", "Clients")} sub={t("Organisations suivies, formules et revenus récurrents.", "Organizations, plans and recurring revenue.")}
        actions={<><Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("clients", rows.map((c) => ({ organisation: c.company_name, contact: c.full_name, email: c.email, formule: c.plan, statut: c.status, mrr: c.mrr, projets: c.projects })))}>CSV</Button><Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Nouveau client", "New client")}</Button></>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3"><Stat label={t("Clients actifs", "Active clients")} value={(st.data ?? []).filter((c) => c.status === "active").length} icon="ri-building-line" /><Stat label="MRR" value={f.money(mrr)} icon="ri-repeat-line" tone="vert" /><Stat label={t("Projets", "Projects")} value={(st.data ?? []).reduce((a, c) => a + (c.projects ?? 0), 0)} icon="ri-folder-chart-line" tone="violet" /></div>
      <div className="mb-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} />
        <SelectBox label={t("Formule", "Plan")} value={plan} onChange={setPlan} options={[{ value: "", label: t("Toutes les formules", "All plans") }, ...PLANS.map((p) => ({ value: p, label: p }))]} />
        <SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["active", "paused", "inactive"].map((p) => ({ value: p, label: p }))]} /></div>
      <Card pad={false}><Async state={st}>{() => <DataTable rows={rows} onRowClick={(r) => nav(`/admin/clients/${r.id}`)} columns={[
        { key: "company", header: t("Organisation", "Company"), sort: (r) => r.company_name, render: (r) => <span className="flex items-center gap-3"><Avatar name={r.company_name} size={32} /><span><span className="block font-semibold text-encre-900">{r.company_name}</span><span className="block text-xs text-encre-500">{r.full_name} · {r.email}</span></span></span> },
        { key: "plan", header: t("Formule", "Plan"), sort: (r) => r.plan, render: (r) => <Pill tone="azur">{r.plan}</Pill> },
        { key: "mrr", header: "MRR", align: "right", sort: (r) => r.mrr, render: (r) => f.money(r.mrr) },
        { key: "projects", header: t("Projets", "Projects"), align: "right", sort: (r) => r.projects },
        { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
        { key: "created_at", header: t("Depuis", "Since"), sort: (r) => r.created_at, render: (r) => f.date(r.created_at) },
      ]} empty={<Empty icon="ri-building-line" title={t("Aucun client", "No clients")} action={<Button onClick={() => setOpen(true)}>{t("Créer un client", "Create a client")}</Button>} />} />}</Async></Card>
      <FormModal open={open} onClose={() => setOpen(false)} title={t("Nouveau client", "New client")} size="lg"
        fields={[{ name: "company_name", label: t("Organisation", "Company"), required: true }, { name: "industry", label: t("Secteur", "Industry") }, { name: "full_name", label: t("Nom du contact", "Contact name"), required: true }, { name: "email", label: "E-mail", type: "email", required: true }, { name: "password", label: t("Mot de passe initial (6 caractères min.)", "Initial password (6 chars min.)"), type: "password", required: true }, { name: "plan", label: t("Formule", "Plan"), type: "select", required: true, options: PLANS.map((p) => ({ value: p, label: p })) }, { name: "mrr", label: t("Revenu mensuel (FCFA)", "Monthly revenue (XAF)"), type: "number", min: 0 }]}
        initial={{ plan: "starter", mrr: 0 }}
        onSubmit={async (v) => { const r = await run<any>(() => api.post("/clients", { ...v, mrr: Number(v.mrr || 0), industry: v.industry || undefined }), t("Client créé", "Client created")); if (r) { st.reload(); nav(`/admin/clients/${r.id}`); } return !!r; }} />
    </>
  );
}

export function AdminClientDetail() {
  const { id } = useParams();
  const { t } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const st = useFetch<any>(`/clients/${id}`);
  const tickets = useFetch<any[]>("/tickets");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [tab, setTab] = useState<"overview" | "projects" | "invoices" | "tickets" | "notes">("overview");
  const [edit, setEdit] = useState(false);
  const [inv, setInv] = useState<string | null>(null);
  return (
    <Async state={st}>{(c) => {
      const myTickets = (tickets.data ?? []).filter((x) => x.client_id === c.id);
      return (
        <>
          <PageHeader back={{ to: "/admin/clients", label: t("Clients", "Clients") }} title={c.company_name} sub={`${c.full_name ?? ""} · ${c.email ?? ""}`}
            actions={<><StatusPill value={c.status} /><Button variant="secondary" icon="ri-edit-line" onClick={() => setEdit(true)}>{t("Modifier", "Edit")}</Button><Button variant="danger" icon="ri-delete-bin-line" onClick={async () => { if (await confirm(t("Supprimer ce client et ses données ?", "Delete this client and its data?"))) { if (await run(() => api.delete(`/clients/${id}`), t("Client supprimé", "Client deleted"))) nav("/admin/clients"); } }}>{t("Supprimer", "Delete")}</Button></>} />
          <Tabs value={tab} onChange={setTab} tabs={[{ value: "overview", label: t("Aperçu", "Overview") }, { value: "projects", label: t("Projets", "Projects"), count: c.projects?.length }, { value: "invoices", label: t("Factures", "Invoices"), count: c.invoices?.length }, { value: "tickets", label: "Support", count: myTickets.length }, { value: "notes", label: "Notes" }]} />
          {tab === "overview" && (
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title={t("Informations", "Details")}><Dl items={[[t("Organisation", "Company"), c.company_name], [t("Secteur", "Industry"), c.industry], [t("Contact", "Contact"), c.full_name], ["E-mail", c.email], [t("Formule", "Plan"), <Pill tone="azur">{c.plan}</Pill>], ["MRR", f.money(c.mrr)], [t("Client depuis", "Client since"), f.date(c.created_at)]]} /></Card>
              <Card title={t("Abonnements", "Subscriptions")}>{c.subscriptions?.length ? <ul className="divide-y divide-trait">{c.subscriptions.map((s: any) => <li key={s.id} className="flex items-center justify-between py-2.5 text-sm"><span className="capitalize text-encre-900">{s.plan} · {s.billing_cycle}</span><span className="flex items-center gap-2">{f.money(s.amount)}<StatusPill value={s.status} /></span></li>)}</ul> : <p className="text-sm text-encre-500">{t("Aucun abonnement enregistré.", "No subscription recorded.")}</p>}</Card>
              <Card title={t("Chiffres clés", "Key figures")}><Dl items={[[t("Facturé", "Invoiced"), f.money((c.invoices ?? []).reduce((a: number, i: any) => a + i.amount, 0))], [t("Encaissé", "Collected"), f.money((c.invoices ?? []).filter((i: any) => i.status === "paid").reduce((a: number, i: any) => a + i.amount, 0))], [t("Projets actifs", "Active projects"), (c.projects ?? []).filter((p: any) => p.status === "active").length]]} /></Card>
            </div>
          )}
          {tab === "projects" && <Card pad={false}><DataTable rows={c.projects ?? []} onRowClick={(r) => nav(`/admin/projects/${r.id}`)} columns={[{ key: "title", header: t("Projet", "Project"), render: (r) => <span className="font-semibold text-encre-900">{r.title}</span> }, { key: "stage", header: t("Étape", "Stage"), render: (r) => <StatusPill value={r.stage} /> }, { key: "progress", header: t("Avancement", "Progress"), render: (r) => <div className="w-28"><Progress value={r.progress} /></div> }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }]} empty={<Empty icon="ri-folder-add-line" title={t("Aucun projet", "No projects")} action={<Link className="font-semibold text-azur-700" to="/admin/projects?new=1">{t("Créer un projet", "Create a project")}</Link>} />} /></Card>}
          {tab === "invoices" && <Card pad={false}><DataTable rows={c.invoices ?? []} onRowClick={(r) => setInv(r.id)} columns={[{ key: "number", header: "N°", render: (r) => <span className="font-semibold text-encre-900">{r.number}</span> }, { key: "amount", header: t("Montant", "Amount"), align: "right", render: (r) => f.money(r.amount) }, { key: "due", header: t("Échéance", "Due"), render: (r) => f.date(r.due_date) }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }]} empty={<Empty icon="ri-bill-line" title={t("Aucune facture", "No invoices")} />} /></Card>}
          {tab === "tickets" && <Card pad={false}><DataTable rows={myTickets} onRowClick={(r) => nav(`/admin/tickets/${r.id}`)} columns={[{ key: "subject", header: t("Sujet", "Subject"), render: (r) => <span className="font-semibold text-encre-900">{r.subject}</span> }, { key: "priority", header: t("Priorité", "Priority"), render: (r) => <StatusPill value={r.priority} /> }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }]} empty={<Empty icon="ri-customer-service-2-line" title={t("Aucun ticket", "No tickets")} />} /></Card>}
          {tab === "notes" && <Card><NotesPanel type="client" id={c.id} /></Card>}
          <InvoiceModal id={inv} onClose={() => setInv(null)} onChanged={st.reload} canManage />
          <FormModal open={edit} onClose={() => setEdit(false)} title={t("Modifier le client", "Edit client")}
            fields={[{ name: "company_name", label: t("Organisation", "Company"), required: true }, { name: "industry", label: t("Secteur", "Industry") }, { name: "plan", label: t("Formule", "Plan"), type: "select", required: true, options: PLANS.map((p) => ({ value: p, label: p })) }, { name: "status", label: t("Statut", "Status"), type: "select", required: true, options: ["active", "paused", "inactive"].map((p) => ({ value: p, label: p })) }, { name: "mrr", label: "MRR (FCFA)", type: "number", min: 0 }, { name: "password", label: t("Nouveau mot de passe (facultatif)", "New password (optional)"), type: "password" }]}
            initial={c}
            onSubmit={async (v) => { const body: any = { company_name: v.company_name, industry: v.industry || undefined, plan: v.plan, status: v.status, mrr: Number(v.mrr || 0) }; if (v.password) body.password = v.password; const r = await run(() => api.patch(`/clients/${id}`, body), t("Client mis à jour", "Client updated")); if (r) st.reload(); return !!r; }} />
          {node}
        </>
      );
    }}</Async>
  );
}
