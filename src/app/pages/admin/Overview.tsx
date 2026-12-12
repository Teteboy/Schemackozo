import { Link } from "react-router-dom";
import { Async, Card, Empty, PageHeader, Stat, StatusPill, useFetch, useFmt, useT, Progress } from "../../kit";
import { BarChart, Donut, HBars } from "../../charts";
import { useAuth } from "@/context/AuthContext";
import { Btn } from "@/site/ui";

export default function AdminOverview() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth();
  const stats = useFetch<any>("/dashboard/admin");
  const leads = useFetch<any[]>("/leads");
  const tickets = useFetch<any[]>("/tickets");
  const projects = useFetch<any[]>("/projects");
  const assess = useFetch<any[]>("/risks/assessments");
  const audit = useFetch<any[]>(user?.role === "admin" ? "/os/audit" : null);
  const count = (rows: any[] | null, key: string): [string, number][] => Object.entries((rows ?? []).reduce((a: Record<string, number>, r) => ({ ...a, [r[key]]: (a[r[key]] ?? 0) + 1 }), {}));
  return (
    <>
      <PageHeader title={t("Vue d'ensemble", "Overview")} sub={t("Activité commerciale, projets, support et revenus en un coup d'œil.", "Sales, projects, support and revenue at a glance.")}
        actions={<><Btn to="/admin/clients?new=1" variant="secondary" size="sm">{t("Nouveau client", "New client")}</Btn><Btn to="/admin/invoices?new=1" size="sm">{t("Nouvelle facture", "New invoice")}</Btn></>} />
      <Async state={stats}>{(s) => (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label={t("Revenu récurrent (MRR)", "Monthly recurring revenue")} value={f.money(s.mrr)} icon="ri-repeat-line" tone="vert" />
            <Stat label={t("Revenus encaissés", "Collected revenue")} value={f.money(s.totalRevenue)} icon="ri-money-dollar-circle-line" />
            <Stat label={t("Clients", "Clients")} value={s.totalClients} icon="ri-building-line" hint={`${s.activeProjects} ${t("projets actifs", "active projects")}`} tone="violet" />
            <Stat label={t("Tickets ouverts", "Open tickets")} value={s.openTickets} icon="ri-customer-service-2-line" tone={s.urgentTickets ? "rouge" : "ambre"} hint={s.urgentTickets ? `${s.urgentTickets} ${t("urgents", "urgent")}` : undefined} />
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2" title={t("Revenus encaissés par mois", "Collected revenue by month")}>
              {s.revenueByMonth.length ? <BarChart data={s.revenueByMonth.map((r: any) => ({ label: r.month, value: r.revenue }))} format={f.money} /> : <Empty icon="ri-line-chart-line" title={t("Pas encore de revenus", "No revenue yet")} text={t("Les factures payées alimenteront ce graphique.", "Paid invoices will feed this chart.")} />}
            </Card>
            <Card title={t("Pipeline commercial", "Sales pipeline")} actions={<Link to="/admin/leads" className="text-sm font-semibold text-azur-700 hover:underline">{t("Ouvrir", "Open")}</Link>}>
              {leads.data?.length ? <Donut data={count(leads.data, "status").map(([k, v]) => ({ label: k, value: v }))} center={{ value: String(leads.data.length), label: t("prospects", "leads") }} /> : <Empty icon="ri-user-search-line" title={t("Aucun prospect", "No leads")} />}
            </Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card pad={false} title={t("Prospects récents", "Recent leads")} actions={<span className="text-xs font-semibold text-azur-700">{s.newLeads} {t("cette semaine", "this week")}</span>}>
              {leads.data?.length ? <ul className="divide-y divide-trait">{leads.data.slice(0, 6).map((l) => <li key={l.id} className="flex items-center gap-3 px-5 py-3"><div className="min-w-0 flex-1"><p className="truncate font-semibold text-encre-900">{l.name}{l.company ? ` · ${l.company}` : ""}</p><p className="truncate text-xs text-encre-500">{l.service_interest ?? l.email} · {f.ago(l.created_at)}</p></div><StatusPill value={l.status} /></li>)}</ul> : <Empty title={t("Aucun prospect", "No leads")} />}
            </Card>
            <Card pad={false} title={t("Tickets à traiter", "Tickets to handle")} actions={<Link to="/admin/tickets" className="text-sm font-semibold text-azur-700 hover:underline">{t("Tout voir", "View all")}</Link>}>
              {(tickets.data ?? []).filter((x) => x.status === "open" || x.status === "in_progress").length ? <ul className="divide-y divide-trait">{(tickets.data ?? []).filter((x) => x.status === "open" || x.status === "in_progress").slice(0, 6).map((x) => <li key={x.id}><Link to={`/admin/tickets/${x.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-azur-50/50"><div className="min-w-0 flex-1"><p className="truncate font-semibold text-encre-900">{x.subject}</p><p className="text-xs text-encre-500">{f.ago(x.created_at)}</p></div><StatusPill value={x.priority} /></Link></li>)}</ul> : <Empty icon="ri-checkbox-circle-line" title={t("Tout est traité", "All caught up")} />}
            </Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card title={t("Projets par étape", "Projects by stage")}>{projects.data?.length ? <HBars data={count(projects.data.filter((p) => p.status === "active"), "stage").map(([k, v]) => ({ label: k, value: v }))} /> : <Empty title={t("Aucun projet", "No projects")} />}</Card>
            <Card pad={false} title={t("Projets à échéance proche", "Projects due soon")}>
              <ul className="divide-y divide-trait">{(projects.data ?? []).filter((p) => p.status === "active" && p.due_date).sort((a, b) => String(a.due_date).localeCompare(String(b.due_date))).slice(0, 5).map((p) => <li key={p.id}><Link to={`/admin/projects/${p.id}`} className="block px-5 py-3 hover:bg-azur-50/50"><div className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold text-encre-900">{p.title}</span><span className="shrink-0 text-xs text-encre-500">{f.date(p.due_date)}</span></div><div className="mt-2"><Progress value={p.progress} /></div></Link></li>)}</ul>
            </Card>
            <Card pad={false} title={t("Évaluations de risques", "Risk assessments")} actions={<Link to="/admin/risk-assessments" className="text-sm font-semibold text-azur-700 hover:underline">{t("Voir", "View")}</Link>}>
              {assess.data?.length ? <ul className="divide-y divide-trait">{assess.data.slice(0, 5).map((a) => <li key={a.id} className="flex items-center justify-between px-5 py-3 text-sm"><span className="truncate text-encre-900">{a.organization || a.contact_name || t("Anonyme", "Anonymous")} <span className="text-encre-500">· {a.sector}</span></span><span className="font-manrope font-extrabold text-encre-900">{a.global_score}</span></li>)}</ul> : <Empty title={t("Aucune évaluation", "No assessments")} />}
            </Card>
          </div>
          {audit.data && <Card pad={false} title={t("Activité récente", "Recent activity")} actions={<Link to="/admin/audit" className="text-sm font-semibold text-azur-700 hover:underline">{t("Journal complet", "Full log")}</Link>}>
            <ul className="divide-y divide-trait">{audit.data.slice(0, 6).map((a) => <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"><span><span className="font-semibold text-encre-900">{a.user_name ?? "Système"}</span> <span className="text-encre-500">· {a.action}</span></span><span className="text-xs text-encre-500">{f.ago(a.created_at)}</span></li>)}</ul></Card>}
        </div>
      )}</Async>
    </>
  );
}
