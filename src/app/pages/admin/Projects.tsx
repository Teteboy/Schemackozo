import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Dl, Empty, FormModal, inputCls, PageHeader, Pill, Progress, SearchBox, SelectBox, Segmented, StatusPill, Tabs, useAction, useConfirm, useFetch, useFmt, useT, type FieldDef, STATUS } from "../../kit";
import { FilesPanel, ProjectTimeline, StageTracker, STAGES } from "../../shared";
import { NotesPanel } from "./Leads";

export function projectFields(t: (a: string, b: string) => string, clients: any[], team: any[]): FieldDef[] {
  const lang = t("fr", "en") as "fr" | "en";
  return [
    { name: "title", label: t("Titre", "Title"), required: true, span: 2 },
    { name: "client_id", label: "Client", type: "select", required: true, options: clients.map((c) => ({ value: c.id, label: c.company_name })) },
    { name: "stage", label: t("Étape", "Stage"), type: "select", required: true, options: STAGES.map((s) => ({ value: s, label: STATUS[s][lang] })) },
    { name: "status", label: t("Statut", "Status"), type: "select", required: true, options: ["active", "paused", "completed", "cancelled"].map((s) => ({ value: s, label: STATUS[s][lang] })) },
    { name: "progress", label: t("Avancement (%)", "Progress (%)"), type: "number", min: 0, max: 100 },
    { name: "start_date", label: t("Début", "Start"), type: "date" }, { name: "due_date", label: t("Échéance", "Due"), type: "date" },
    { name: "budget", label: "Budget" }, { name: "spent", label: t("Dépensé", "Spent") },
    { name: "description", label: "Description", type: "textarea" },
    { name: "team", label: t("Équipe", "Team"), type: "multiselect", options: team.map((u) => ({ value: u.full_name, label: u.full_name })) },
    { name: "tech_stack", label: t("Technologies", "Tech stack"), type: "tags" },
    { name: "thumbnail_url", label: t("Image de couverture (URL)", "Cover image (URL)"), type: "url", span: 2 },
    { name: "video_url", label: t("Vidéo de démonstration (URL)", "Demo video (URL)"), type: "url", span: 2 },
    { name: "featured", label: t("Mettre en avant", "Feature"), type: "checkbox" }, { name: "add_to_portfolio", label: t("Publier dans les réalisations", "Publish in portfolio"), type: "checkbox" },
  ];
}
export const cleanProject = (v: Record<string, any>) => ({
  ...v, progress: Number(v.progress || 0), tech_stack: (v.tech_stack ?? []).filter(Boolean), team: v.team ?? [],
  thumbnail_url: v.thumbnail_url || "", video_url: v.video_url || "", start_date: v.start_date || undefined, due_date: v.due_date || undefined, budget: v.budget || undefined, spent: v.spent || undefined,
});

export function AdminProjects({ base = "/admin/projects" }: { base?: string }) {
  const { t, lang } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/projects");
  const clients = useFetch<any[]>("/clients");
  const team = useFetch<any[]>("/users/team");
  const { run } = useAction();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("active");
  const [view, setView] = useState<"table" | "stages">("table");
  const [open, setOpen] = useState(false);
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const cname = (id: string) => clients.data?.find((c) => c.id === id)?.company_name ?? "—";
  const rows = (st.data ?? []).filter((p) => (!q || p.title.toLowerCase().includes(q.toLowerCase())) && (!status || p.status === status));
  return (
    <>
      <PageHeader title={t("Projets", "Projects")} sub={t("Tous les projets clients, de l'initialisation à la mise en ligne.", "All client projects, from kickoff to launch.")}
        actions={<Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Nouveau projet", "New project")}</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3"><SearchBox value={q} onChange={setQ} />
        <SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["active", "paused", "completed", "cancelled"].map((s) => ({ value: s, label: STATUS[s][lang] }))]} />
        <Segmented value={view} onChange={setView} options={[{ value: "table", label: t("Liste", "List") }, { value: "stages", label: t("Par étape", "By stage") }]} /></div>
      <Async state={st}>{() => view === "table" ? (
        <Card pad={false}><DataTable rows={rows} onRowClick={(r) => nav(`${base}/${r.id}`)} columns={[
          { key: "title", header: t("Projet", "Project"), sort: (r) => r.title, render: (r) => <span><span className="block font-semibold text-encre-900">{r.title}</span><span className="text-xs text-encre-500">{cname(r.client_id)}</span></span> },
          { key: "stage", header: t("Étape", "Stage"), render: (r) => <StatusPill value={r.stage} /> },
          { key: "progress", header: t("Avancement", "Progress"), sort: (r) => r.progress, render: (r) => <div className="flex items-center gap-2"><div className="w-24"><Progress value={r.progress} /></div><span className="text-xs">{r.progress}%</span></div> },
          { key: "due", header: t("Échéance", "Due"), sort: (r) => r.due_date ?? "9999", render: (r) => (r.due_date ? f.date(r.due_date) : "—") },
          { key: "team", header: t("Équipe", "Team"), render: (r) => <span className="text-xs">{(r.team ?? []).slice(0, 2).join(", ")}{(r.team ?? []).length > 2 ? ` +${r.team.length - 2}` : ""}</span> },
          { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
        ]} empty={<Empty icon="ri-folder-add-line" title={t("Aucun projet", "No projects")} action={<Button onClick={() => setOpen(true)}>{t("Créer un projet", "Create a project")}</Button>} />} /></Card>
      ) : (
        <div className="grid gap-4 overflow-x-auto md:grid-cols-3 xl:grid-cols-5">{STAGES.map((s) => (
          <div key={s} className="min-w-[220px] rounded-2xl bg-slate-100/80 p-3"><div className="mb-3 flex items-center justify-between px-1"><StatusPill value={s} /><span className="text-xs font-semibold text-encre-500">{rows.filter((p) => p.stage === s).length}</span></div>
            <ul className="space-y-2.5">{rows.filter((p) => p.stage === s).map((p) => <li key={p.id}><Link to={`${base}/${p.id}`} className="block rounded-xl border border-trait bg-white p-3.5 shadow-n1 hover:border-azur-600"><p className="font-semibold text-encre-900">{p.title}</p><p className="text-xs text-encre-500">{cname(p.client_id)}</p><div className="mt-2"><Progress value={p.progress} /></div></Link></li>)}</ul></div>))}</div>
      )}</Async>
      <FormModal open={open} onClose={() => setOpen(false)} size="lg" title={t("Nouveau projet", "New project")} fields={projectFields(t, clients.data ?? [], team.data ?? [])} initial={{ stage: "kickoff", status: "active", progress: 0 }}
        onSubmit={async (v) => { const r = await run<any>(() => api.post("/projects", cleanProject(v)), t("Projet créé", "Project created")); if (r) { st.reload(); nav(`${base}/${r.id}`); } return !!r; }} />
    </>
  );
}

export function AdminProjectDetail({ base = "/admin/projects", back = "/admin/projects" }: { base?: string; back?: string }) {
  const { id } = useParams();
  const { t, lang } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const st = useFetch<any>(`/projects/${id}`);
  const clients = useFetch<any[]>("/clients");
  const team = useFetch<any[]>("/users/team");
  const files = useFetch<any[]>(`/files?project_id=${id}`);
  const tasks = useFetch<any[]>(`/os/tasks?project_id=${id}`);
  const deploys = useFetch<any[]>(`/os/deployments?project_id=${id}`);
  const { run, busy } = useAction();
  const { confirm, node } = useConfirm();
  const [tab, setTab] = useState<"overview" | "updates" | "files" | "tasks" | "deploys" | "notes">("overview");
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState("");
  const post = async (e: FormEvent) => { e.preventDefault(); if (msg.trim() && await run(() => api.post(`/projects/${id}/updates`, { message: msg }), t("Mise à jour publiée", "Update posted"))) { setMsg(""); st.reload(); } };
  return (
    <Async state={st}>{(p) => (
      <>
        <PageHeader back={{ to: back, label: t("Projets", "Projects") }} title={p.title} sub={`${p.client?.company_name ?? ""}`}
          actions={<><StatusPill value={p.status} />{p.add_to_portfolio && <Pill tone="violet">{t("Publié", "Published")}</Pill>}<Button variant="secondary" icon="ri-edit-line" onClick={() => setEdit(true)}>{t("Modifier", "Edit")}</Button><Button variant="danger" icon="ri-delete-bin-line" onClick={async () => { if (await confirm(t("Supprimer ce projet ?", "Delete this project?"))) { if (await run(() => api.delete(`/projects/${id}`), t("Projet supprimé", "Project deleted"))) nav(back); } }}>{t("Supprimer", "Delete")}</Button></>} />
        <Tabs value={tab} onChange={setTab} tabs={[{ value: "overview", label: t("Aperçu", "Overview") }, { value: "updates", label: t("Journal client", "Client updates"), count: p.updates?.length }, { value: "files", label: t("Fichiers", "Files"), count: files.data?.length }, { value: "tasks", label: t("Tâches", "Tasks"), count: tasks.data?.length }, { value: "deploys", label: t("Déploiements", "Deployments"), count: deploys.data?.length }, { value: "notes", label: "Notes" }]} />
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <Card title={t("Avancement", "Progress")}><StageTracker stage={p.stage} /><div className="mt-5"><div className="mb-1 flex justify-between text-sm"><span className="text-encre-500">{t("Global", "Overall")}</span><span className="font-semibold text-encre-900">{p.progress}%</span></div><Progress value={p.progress} /></div>
                <div className="mt-4 flex flex-wrap gap-2">{STAGES.map((s) => <Button key={s} size="sm" variant={s === p.stage ? "primary" : "secondary"} onClick={async () => { if (await run(() => api.patch(`/projects/${id}`, { stage: s }), t("Étape mise à jour", "Stage updated"))) st.reload(); }}>{STATUS[s][lang]}</Button>)}</div></Card>
              {p.description && <Card title="Description"><p className="whitespace-pre-line text-sm text-encre-700">{p.description}</p></Card>}
            </div>
            <div className="space-y-6">
              <Card title={t("Informations", "Details")}><Dl items={[["Client", p.client ? <Link className="text-azur-700" to={`/admin/clients/${p.client.id}`}>{p.client.company_name}</Link> : "—"], [t("Début", "Start"), p.start_date ? f.date(p.start_date) : "—"], [t("Échéance", "Due"), p.due_date ? f.date(p.due_date) : "—"], ["Budget", p.budget], [t("Dépensé", "Spent"), p.spent]]} /></Card>
              <Card title={t("Équipe", "Team")}>{p.team?.length ? <ul className="space-y-1.5 text-sm font-semibold text-encre-900">{p.team.map((m: string) => <li key={m}>{m}</li>)}</ul> : <p className="text-sm text-encre-500">—</p>}</Card>
              <Card title={t("Technologies", "Tech stack")}><div className="flex flex-wrap gap-2">{(p.tech_stack ?? []).map((x: string) => <Pill key={x} tone="azur">{x}</Pill>)}</div></Card>
            </div>
          </div>
        )}
        {tab === "updates" && <div className="grid gap-6 lg:grid-cols-[1fr_380px]"><Card title={t("Historique", "History")}><ProjectTimeline updates={p.updates ?? []} /></Card>
          <Card title={t("Publier une mise à jour", "Post an update")}><form onSubmit={post}><textarea className={`${inputCls} mt-0`} rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t("Visible par le client…", "Visible to the client…")} /><div className="mt-3 flex justify-end"><Button type="submit" icon="ri-send-plane-2-line" disabled={busy || !msg.trim()}>{t("Publier", "Post")}</Button></div></form></Card></div>}
        {tab === "files" && <FilesPanel projectId={id} staff rows={files.data ?? []} reload={files.reload} />}
        {tab === "tasks" && <Card pad={false}><DataTable rows={tasks.data ?? []} columns={[{ key: "title", header: t("Tâche", "Task"), render: (r) => <span className="font-semibold text-encre-900">{r.title}</span> }, { key: "assignee", header: t("Responsable", "Assignee"), render: (r) => r.assignee_name ?? "—" }, { key: "priority", header: t("Priorité", "Priority"), render: (r) => <StatusPill value={r.priority} /> }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }, { key: "due", header: t("Échéance", "Due"), render: (r) => (r.due_date ? f.date(r.due_date) : "—") }]} empty={<Empty icon="ri-kanban-view" title={t("Aucune tâche", "No tasks")} action={<Link className="font-semibold text-azur-700" to="/os/taches">{t("Ouvrir le tableau", "Open the board")}</Link>} />} /></Card>}
        {tab === "deploys" && <Card pad={false}><DataTable rows={deploys.data ?? []} columns={[{ key: "version", header: "Version", render: (r) => <span className="font-mono text-xs">{r.version ?? "—"}</span> }, { key: "environment", header: t("Environnement", "Environment"), render: (r) => r.environment }, { key: "branch", header: "Branche", render: (r) => <span className="font-mono text-xs">{r.branch ?? "—"}</span> }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }, { key: "date", header: "Date", render: (r) => f.dateTime(r.created_at) }]} empty={<Empty icon="ri-rocket-line" title={t("Aucun déploiement", "No deployments")} />} /></Card>}
        {tab === "notes" && <Card><NotesPanel type="project" id={p.id} /></Card>}
        <FormModal open={edit} onClose={() => setEdit(false)} size="lg" title={t("Modifier le projet", "Edit project")} fields={projectFields(t, clients.data ?? [], team.data ?? [])} initial={{ ...p, add_to_portfolio: p.add_to_portfolio }}
          onSubmit={async (v) => { const r = await run(() => api.patch(`/projects/${id}`, cleanProject(v)), t("Projet mis à jour", "Project updated")); if (r) st.reload(); return !!r; }} />
        {node}
      </>
    )}</Async>
  );
}
