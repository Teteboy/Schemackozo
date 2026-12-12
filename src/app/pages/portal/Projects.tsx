import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Async, Card, DataTable, Dl, Empty, PageHeader, Progress, SearchBox, SelectBox, StatusPill, Tabs, useFetch, useFmt, useT, Pill } from "../../kit";
import { FilesPanel, ProjectTimeline, StageTracker } from "../../shared";

export function PortalProjects() {
  const { t } = useT();
  const f = useFmt();
  const st = useFetch<any[]>("/projects");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const rows = (st.data ?? []).filter((p) => (!q || p.title.toLowerCase().includes(q.toLowerCase())) && (!status || p.status === status));
  return (
    <>
      <PageHeader title={t("Mes projets", "My projects")} sub={t("Suivez l'avancement, les échéances et les livrables de chaque projet.", "Track progress, deadlines and deliverables for each project.")} />
      <Async state={st}>{() => (
        <>
          <div className="mb-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} /><SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["active", "paused", "completed", "cancelled"].map((s) => ({ value: s, label: s }))]} /></div>
          {rows.length === 0 ? <Card><Empty icon="ri-folder-add-line" title={t("Aucun projet trouvé", "No project found")} /></Card> : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {rows.map((p) => (
                <Link key={p.id} to={`/dashboard/projects/${p.id}`} className="group overflow-hidden rounded-2xl border border-trait bg-white shadow-n1 transition-shadow hover:shadow-n2">
                  {p.thumbnail_url && <div className="aspect-[16/8] overflow-hidden bg-azur-50"><img src={p.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>}
                  <div className="p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-manrope text-lg font-extrabold text-encre-900">{p.title}</h3><StatusPill value={p.status} /></div>
                    <p className="mt-1 line-clamp-2 text-sm text-encre-500">{p.description}</p>
                    <div className="mt-4"><div className="mb-1 flex justify-between text-xs"><StatusPill value={p.stage} /><span className="font-semibold text-encre-900">{p.progress}%</span></div><Progress value={p.progress} /></div>
                    <p className="mt-3 text-xs text-encre-500">{t("Échéance", "Due")} : {p.due_date ? f.date(p.due_date) : "—"}</p></div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}</Async>
    </>
  );
}

export function PortalProjectDetail() {
  const { id } = useParams();
  const { t } = useT();
  const f = useFmt();
  const st = useFetch<any>(`/projects/${id}`);
  const files = useFetch<any[]>(`/files?project_id=${id}`);
  const tickets = useFetch<any[]>(`/tickets?project_id=${id}`);
  const [tab, setTab] = useState<"overview" | "updates" | "files" | "tickets">("overview");
  return (
    <Async state={st}>{(p) => (
      <>
        <PageHeader back={{ to: "/dashboard/projects", label: t("Mes projets", "My projects") }} title={p.title} sub={p.description} actions={<StatusPill value={p.status} />} />
        <Tabs value={tab} onChange={setTab} tabs={[{ value: "overview", label: t("Aperçu", "Overview") }, { value: "updates", label: t("Journal", "Updates"), count: p.updates?.length }, { value: "files", label: t("Documents", "Documents"), count: files.data?.length }, { value: "tickets", label: t("Support", "Support"), count: tickets.data?.length }]} />
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <Card title={t("Étape en cours", "Current stage")}><StageTracker stage={p.stage} /><div className="mt-5"><div className="mb-1 flex justify-between text-sm"><span className="text-encre-500">{t("Avancement global", "Overall progress")}</span><span className="font-semibold text-encre-900">{p.progress}%</span></div><Progress value={p.progress} /></div></Card>
              {p.video_url && <Card title={t("Démonstration", "Demo")}><a href={p.video_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-azur-700 hover:underline"><i className="ri-play-circle-line text-xl" aria-hidden />{t("Voir la démonstration vidéo", "Watch the demo video")}</a></Card>}
              <Card title={t("Dernières mises à jour", "Latest updates")}><ProjectTimeline updates={(p.updates ?? []).slice(0, 4)} /></Card>
            </div>
            <div className="space-y-6">
              <Card title={t("Informations", "Details")}><Dl items={[[t("Début", "Start"), p.start_date ? f.date(p.start_date) : "—"], [t("Échéance", "Due"), p.due_date ? f.date(p.due_date) : "—"], [t("Budget", "Budget"), p.budget], [t("Dépensé", "Spent"), p.spent]]} /></Card>
              {!!p.team?.length && <Card title={t("Équipe", "Team")}><ul className="space-y-2">{p.team.map((m: string) => <li key={m} className="flex items-center gap-2 text-sm font-semibold text-encre-900"><i className="ri-user-line text-azur-600" aria-hidden />{m}</li>)}</ul></Card>}
              {!!p.tech_stack?.length && <Card title={t("Technologies", "Technology")}><div className="flex flex-wrap gap-2">{p.tech_stack.map((x: string) => <Pill key={x} tone="azur">{x}</Pill>)}</div></Card>}
            </div>
          </div>
        )}
        {tab === "updates" && <Card><ProjectTimeline updates={p.updates ?? []} /></Card>}
        {tab === "files" && <FilesPanel rows={files.data ?? []} reload={files.reload} />}
        {tab === "tickets" && <Card pad={false}><DataTable rows={tickets.data ?? []} columns={[{ key: "subject", header: t("Sujet", "Subject"), render: (r) => <Link className="font-semibold text-azur-700 hover:underline" to={`/dashboard/tickets/${r.id}`}>{r.subject}</Link> }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }, { key: "created_at", header: "Date", render: (r) => f.date(r.created_at) }]} empty={<Empty icon="ri-customer-service-2-line" title={t("Aucun ticket lié", "No linked ticket")} />} /></Card>}
      </>
    )}</Async>
  );
}
