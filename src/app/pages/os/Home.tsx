import { Link } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Button, Card, Empty, PageHeader, Pill, Progress, Stat, StatusPill, useAction, useFetch, useFmt, useT } from "../../kit";

export default function OsHome() {
  const { t, lang } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const st = useFetch<any>("/os/overview");
  const { run, busy } = useAction();
  const clock = async (kind: "clock-in" | "clock-out") => { if (await run(() => api.post(`/os/attendance/${kind}`, {}), kind === "clock-in" ? t("Arrivée pointée", "Clocked in") : t("Départ pointé", "Clocked out"))) st.reload(); };
  const hour = new Date().getHours();
  const hello = hour < 12 ? t("Bonjour", "Good morning") : hour < 18 ? t("Bon après-midi", "Good afternoon") : t("Bonsoir", "Good evening");
  return (
    <>
      <PageHeader title={`${hello}, ${String(user?.name ?? "").split(" ")[0]}`} sub={new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "full" }).format(new Date())} />
      <Async state={st}>{(d) => {
        const a = d.attendance;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label={t("Mes tâches ouvertes", "My open tasks")} value={d.myOpenTasks} icon="ri-checkbox-circle-line" />
              <Stat label={t("Tickets à traiter", "Tickets to handle")} value={d.openTickets} icon="ri-customer-service-2-line" tone="ambre" />
              <Stat label={t("Nouveaux prospects", "New leads")} value={d.newLeads} icon="ri-user-star-line" tone="violet" />
              <Stat label={t("Canaux", "Channels")} value={d.channels} icon="ri-chat-3-line" tone="vert" />
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={t("Pointage du jour", "Today's attendance")}>
                <div className="space-y-3">
                  <p className="text-sm text-encre-700">{!a ? t("Vous n'avez pas encore pointé aujourd'hui.", "You haven't clocked in today.") : a.clock_out ? `${t("Journée terminée", "Day complete")} · ${f.time(a.clock_in)} → ${f.time(a.clock_out)}` : `${t("Arrivé à", "In since")} ${f.time(a.clock_in)}`}</p>
                  {!a && <Button icon="ri-login-circle-line" onClick={() => clock("clock-in")} disabled={busy}>{t("Pointer mon arrivée", "Clock in")}</Button>}
                  {a && !a.clock_out && <Button variant="secondary" icon="ri-logout-circle-line" onClick={() => clock("clock-out")} disabled={busy}>{t("Pointer mon départ", "Clock out")}</Button>}
                </div>
              </Card>
              <Card title={t("Mes échéances", "My deadlines")} actions={<Link className="text-sm font-semibold text-azur-600" to="/os/taches">{t("Toutes", "All")}</Link>}>
                {d.dueSoon.length ? <ul className="divide-y divide-trait">{d.dueSoon.map((x: any) => <li key={x.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><div className="min-w-0"><div className="truncate font-semibold text-encre-900">{x.title}</div><div className="text-xs text-encre-500">{x.project_title ?? t("Sans projet", "No project")}</div></div><Pill tone={new Date(x.due_date) < new Date() ? "rouge" : "gris"}>{f.date(x.due_date)}</Pill></li>)}</ul> : <Empty icon="ri-checkbox-circle-line" title={t("Rien d'urgent", "Nothing urgent")} />}
              </Card>
              <Card title={t("Cette semaine", "This week")} actions={<Link className="text-sm font-semibold text-azur-600" to="/os/agenda">{t("Agenda", "Calendar")}</Link>}>
                {d.events.length ? <ul className="space-y-2.5">{d.events.map((e: any) => <li key={e.id} className="flex gap-3 text-sm"><div className="w-14 shrink-0 rounded-lg bg-azur-50 py-1 text-center text-azur-700"><div className="text-xs font-semibold uppercase">{new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { month: "short" }).format(new Date(e.starts_at))}</div><div className="font-manrope text-lg font-extrabold">{new Date(e.starts_at).getDate()}</div></div><div><div className="font-semibold text-encre-900">{e.title}</div><div className="text-xs text-encre-500">{e.all_day ? t("Journée entière", "All day") : f.time(e.starts_at)}{e.location ? ` · ${e.location}` : ""}</div></div></li>)}</ul> : <Empty icon="ri-calendar-line" title={t("Aucun événement", "No events")} />}
              </Card>
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={t("Annonces", "Announcements")} className="xl:col-span-1">
                {d.announcements.length ? <ul className="space-y-3">{d.announcements.map((m: any) => <li key={m.id} className="rounded-lg bg-brume p-3 text-sm"><div className="text-xs text-encre-500">{m.author_name} · {f.ago(m.created_at)}</div><p className="mt-1 whitespace-pre-wrap text-encre-900">{m.body}</p></li>)}</ul> : <Empty icon="ri-megaphone-line" title={t("Aucune annonce", "No announcements")} />}
              </Card>
              <Card title={t("Projets actifs", "Active projects")} className="xl:col-span-1" actions={<Link className="text-sm font-semibold text-azur-600" to="/os/projets">{t("Tous", "All")}</Link>}>
                {d.projects.length ? <ul className="space-y-3">{d.projects.map((p: any) => <li key={p.id}><Link to={`/os/projets/${p.id}`} className="block"><div className="flex items-center justify-between text-sm"><span className="font-semibold text-encre-900">{p.title}</span><StatusPill value={p.stage} /></div><div className="mt-1.5"><Progress value={p.progress} /></div></Link></li>)}</ul> : <Empty title={t("Aucun projet actif", "No active projects")} />}
              </Card>
              <Card title={t("Documents épinglés", "Pinned documents")} className="xl:col-span-1" actions={<Link className="text-sm font-semibold text-azur-600" to="/os/docs">{t("Base de connaissances", "Knowledge base")}</Link>}>
                {d.pinnedDocs.length ? <ul className="divide-y divide-trait">{d.pinnedDocs.map((x: any) => <li key={x.id}><Link to={`/os/docs/${x.id}`} className="flex items-center gap-3 py-2.5 text-sm hover:text-azur-700"><i className="ri-pushpin-2-line text-azur-600" aria-hidden /><span className="font-semibold">{x.title}</span><Pill>{x.category}</Pill></Link></li>)}</ul> : <Empty icon="ri-pushpin-2-line" title={t("Rien d'épinglé", "Nothing pinned")} />}
              </Card>
            </div>
          </div>
        );
      }}</Async>
    </>
  );
}
