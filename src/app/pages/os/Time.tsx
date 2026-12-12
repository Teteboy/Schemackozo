import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Button, Card, DataTable, Empty, exportCsv, FormModal, IconButton, isoDay, PageHeader, Pill, Stat, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";
import { BarChart } from "../../charts";

export default function OsTime() {
  const { t, lang } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const [params, setParams] = useSearchParams();
  const from = useMemo(() => { const d = new Date(); d.setDate(d.getDate() - 29); return isoDay(d); }, []);
  const st = useFetch<any[]>(`/os/time?from=${from}`);
  const projects = useFetch<any[]>("/projects");
  const tasks = useFetch<any[]>("/os/tasks?mine=true");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  return (
    <>
      <PageHeader title={t("Suivi du temps", "Time tracking")} sub={user?.role === "admin" ? t("Temps saisi par toute l'équipe sur 30 jours.", "Time logged by the whole team over 30 days.") : t("Vos heures sur les 30 derniers jours.", "Your hours over the last 30 days.")}
        actions={<><Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("temps", (st.data ?? []).map((r) => ({ date: r.date, membre: r.user_name, projet: r.project_title, tache: r.task_title, minutes: r.minutes, facturable: r.billable, note: r.note })))}>CSV</Button><Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Saisir du temps", "Log time")}</Button></>} />
      <Async state={st}>{(rows) => {
        const total = rows.reduce((a, r) => a + r.minutes, 0);
        const bill = rows.filter((r) => r.billable).reduce((a, r) => a + r.minutes, 0);
        const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = isoDay(d); return { label: new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "short" }).format(d), value: Math.round(rows.filter((r) => String(r.date).slice(0, 10) === k).reduce((a, r) => a + r.minutes, 0) / 6) / 10 }; });
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3"><Stat label={t("Total (30 j)", "Total (30 d)")} value={f.hours(total)} icon="ri-timer-line" /><Stat label={t("Facturable", "Billable")} value={f.hours(bill)} icon="ri-money-dollar-circle-line" tone="vert" hint={total ? `${Math.round((bill / total) * 100)} %` : undefined} /><Stat label={t("Saisies", "Entries")} value={rows.length} icon="ri-list-check" tone="violet" /></div>
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={t("Heures sur 7 jours", "Hours over 7 days")}><BarChart data={week} format={(n) => `${n} h`} /></Card>
              <Card pad={false} className="xl:col-span-2"><DataTable rows={rows} empty={<Empty icon="ri-timer-line" title={t("Aucune saisie", "No entries")} />} columns={[
                { key: "d", header: "Date", sort: (r) => r.date, render: (r) => f.date(r.date) },
                ...(user?.role === "admin" ? [{ key: "u", header: t("Membre", "Member"), render: (r: any) => r.user_name }] : []),
                { key: "p", header: t("Projet / tâche", "Project / task"), render: (r) => <div><div className="font-semibold text-encre-900">{r.project_title ?? "—"}</div><div className="text-xs text-encre-500">{r.task_title ?? r.note ?? ""}</div></div> },
                { key: "m", header: t("Durée", "Duration"), sort: (r) => r.minutes, render: (r) => <span className="font-semibold">{f.hours(r.minutes)}</span> },
                { key: "b", header: "", render: (r) => r.billable ? <Pill tone="vert">{t("Facturable", "Billable")}</Pill> : <Pill>{t("Interne", "Internal")}</Pill> },
                { key: "x", header: "", align: "right" as const, render: (r) => (r.user_id === user?.id || user?.role === "admin") ? <IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cette saisie ?", "Delete this entry?"))) { if (await run(() => api.delete(`/os/time/${r.id}`))) st.reload(); } }} /> : null },
              ]} /></Card>
            </div>
          </div>);
      }}</Async>
      <FormModal open={open} onClose={() => setOpen(false)} title={t("Saisir du temps", "Log time")} initial={{ date: isoDay(), billable: true }}
        fields={[{ name: "date", label: "Date", type: "date", required: true }, { name: "hours", label: t("Durée (heures)", "Duration (hours)"), type: "number", required: true, min: 0.25 }, { name: "project_id", label: t("Projet", "Project"), type: "select", options: (projects.data ?? []).map((p) => ({ value: p.id, label: p.title })) }, { name: "task_id", label: t("Tâche", "Task"), type: "select", options: (tasks.data ?? []).map((x) => ({ value: x.id, label: x.title })) }, { name: "note", label: "Note", span: 2 }, { name: "billable", label: t("Facturable", "Billable"), type: "checkbox" }]}
        onSubmit={async (v) => { const r = await run(() => api.post("/os/time", { date: v.date, minutes: Math.round(Number(v.hours) * 60), project_id: v.project_id || null, task_id: v.task_id || null, note: v.note || undefined, billable: !!v.billable }), t("Temps enregistré", "Time logged")); if (r) st.reload(); return !!r; }} />
      {node}
    </>
  );
}
