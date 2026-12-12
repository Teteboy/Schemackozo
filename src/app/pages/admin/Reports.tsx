import { Async, Card, Empty, PageHeader, useFetch, useFmt, useT, STATUS } from "../../kit";
import { BarChart, Donut, HBars, LineChart } from "../../charts";
import { useSite } from "@/site/lang";

export function ReportsView() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const st = useFetch<any>("/os/reports");
  const label = (k: string) => STATUS[k]?.[lang] ?? k;
  return (
    <Async state={st}>{(r) => {
      const months = Array.from(new Set([...r.revenueByMonth.map((x: any) => x.month), ...r.expensesByMonth.map((x: any) => x.month)])).sort();
      const val = (rows: any[], m: string) => rows.find((x) => x.month === m)?.total ?? 0;
      const profit = months.map((m) => val(r.revenueByMonth, m) - val(r.expensesByMonth, m));
      return (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title={t("Revenus, dépenses et résultat", "Revenue, expenses and profit")}>
              {months.length ? <LineChart labels={months.map((m) => m.slice(2))} format={f.money} series={[{ name: t("Revenus", "Revenue"), values: months.map((m) => val(r.revenueByMonth, m)) }, { name: t("Dépenses", "Expenses"), values: months.map((m) => val(r.expensesByMonth, m)), color: "#C4570A" }, { name: t("Résultat", "Profit"), values: profit.map((p) => Math.max(0, p)), color: "#1F9D6B" }]} /> : <Empty icon="ri-line-chart-line" title={t("Pas encore de données financières", "No financial data yet")} />}
            </Card>
            <Card title={t("Heures par projet (90 jours)", "Hours by project (90 days)")}>{r.hoursByProject.length ? <HBars data={r.hoursByProject.map((x: any) => ({ label: x.project, value: x.hours }))} format={(n) => `${n} h`} /> : <Empty icon="ri-timer-line" title={t("Aucune saisie de temps", "No time logged")} />}</Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card title={t("Tâches par statut", "Tasks by status")}>{r.tasksByStatus.length ? <Donut data={r.tasksByStatus.map((x: any) => ({ label: label(x.status), value: x.n }))} size={140} /> : <Empty title={t("Aucune tâche", "No tasks")} />}</Card>
            <Card title={t("Projets par étape", "Projects by stage")}>{r.projectsByStage.length ? <BarChart data={r.projectsByStage.map((x: any) => ({ label: label(x.stage).slice(0, 8), value: x.n }))} height={170} /> : <Empty title={t("Aucun projet", "No projects")} />}</Card>
            <Card title={t("Tickets par statut", "Tickets by status")}>{r.ticketsByStatus.length ? <Donut data={r.ticketsByStatus.map((x: any) => ({ label: label(x.status), value: x.n }))} size={140} /> : <Empty title={t("Aucun ticket", "No tickets")} />}</Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card title={t("Prospects par statut", "Leads by status")}>{r.leadsByStatus.length ? <HBars data={r.leadsByStatus.map((x: any) => ({ label: label(x.status), value: x.n }))} /> : <Empty title={t("Aucun prospect", "No leads")} />}</Card>
            <Card title={t("Dépenses par catégorie", "Expenses by category")}>{r.expensesByCategory.length ? <HBars data={r.expensesByCategory.map((x: any) => ({ label: x.category, value: x.total }))} format={f.money} color="#C4570A" /> : <Empty title={t("Aucune dépense approuvée", "No approved expenses")} />}</Card>
            <Card title={t("Charge de travail (tâches ouvertes)", "Workload (open tasks)")}>{r.workload.length ? <HBars data={r.workload.map((x: any) => ({ label: x.name, value: x.n }))} color="#7C5CD6" /> : <Empty title={t("Aucune tâche ouverte", "No open tasks")} />}</Card>
          </div>
        </div>
      );
    }}</Async>
  );
}
export default function AdminReports() {
  const { t } = useT();
  return (<><PageHeader title={t("Rapports", "Reports")} sub={t("Indicateurs consolidés de l'activité.", "Consolidated activity indicators.")} /><ReportsView /></>);
}
