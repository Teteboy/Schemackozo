import { useMemo } from "react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Avatar, Button, Card, DataTable, Empty, isoDay, PageHeader, Pill, Stat, useAction, useFetch, useFmt, useT } from "../../kit";

export default function OsAttendance() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const today = useFetch<any[]>("/os/attendance/today");
  const from = useMemo(() => { const d = new Date(); d.setDate(d.getDate() - 30); return isoDay(d); }, []);
  const hist = useFetch<any[]>(`/os/attendance?from=${from}`);
  const { run, busy } = useAction();
  const mine = today.data?.find((u) => u.id === user?.id);
  const act = async (k: "clock-in" | "clock-out") => { if (await run(() => api.post(`/os/attendance/${k}`, {}), k === "clock-in" ? t("Arrivée pointée", "Clocked in") : t("Départ pointé", "Clocked out"))) { today.reload(); hist.reload(); } };
  const tone: Record<string, any> = { present: "vert", done: "azur", leave: "ambre", absent: "gris" };
  const label: Record<string, string> = { present: t("Présent", "In"), done: t("Parti", "Left"), leave: t("En congé", "On leave"), absent: t("Absent", "Absent") };
  return (
    <>
      <PageHeader title={t("Présences", "Attendance")} sub={t("Pointage quotidien et présence de l'équipe.", "Daily clocking and team presence.")}
        actions={mine?.status === "absent" ? <Button icon="ri-login-circle-line" onClick={() => act("clock-in")} disabled={busy}>{t("Pointer mon arrivée", "Clock in")}</Button> : mine?.status === "present" ? <Button variant="secondary" icon="ri-logout-circle-line" onClick={() => act("clock-out")} disabled={busy}>{t("Pointer mon départ", "Clock out")}</Button> : null} />
      <Async state={today}>{(team) => (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">{(["present", "done", "leave", "absent"] as const).map((k) => <Stat key={k} label={label[k]} value={team.filter((u) => u.status === k).length} tone={tone[k]} icon={k === "present" ? "ri-user-follow-line" : k === "done" ? "ri-logout-circle-line" : k === "leave" ? "ri-sun-line" : "ri-user-unfollow-line"} />)}</div>
          <Card title={t("Équipe aujourd'hui", "Team today")}><ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{team.map((u) => <li key={u.id} className="flex items-center gap-3 rounded-xl border border-trait p-3"><Avatar name={u.full_name} src={u.avatar_url} size={40} /><div className="min-w-0 flex-1"><div className="truncate font-semibold text-encre-900">{u.full_name}</div><div className="text-xs text-encre-500">{u.clock_in ? `${f.time(u.clock_in)}${u.clock_out ? ` → ${f.time(u.clock_out)}` : ""}` : u.job_title ?? ""}</div></div><Pill tone={tone[u.status]} dot>{label[u.status]}</Pill></li>)}</ul></Card>
          <Card pad={false} title={user?.role === "admin" ? t("Feuille de présence (30 jours)", "Timesheet (30 days)") : t("Mon historique (30 jours)", "My history (30 days)")}>
            <Async state={hist}>{(rows) => <DataTable rows={rows} empty={<Empty icon="ri-calendar-check-line" title={t("Aucun pointage", "No records")} />} columns={[
              { key: "d", header: "Date", sort: (r) => r.date, render: (r) => f.date(r.date) },
              ...(user?.role === "admin" ? [{ key: "u", header: t("Membre", "Member"), render: (r: any) => r.user_name }] : []),
              { key: "i", header: t("Arrivée", "In"), render: (r) => f.time(r.clock_in) }, { key: "o", header: t("Départ", "Out"), render: (r) => (r.clock_out ? f.time(r.clock_out) : "—") },
              { key: "h", header: t("Durée", "Duration"), render: (r) => (r.clock_out ? f.hours(Math.round((new Date(r.clock_out).getTime() - new Date(r.clock_in).getTime()) / 60000)) : "—") },
            ]} />}</Async>
          </Card>
        </div>
      )}</Async>
    </>
  );
}
