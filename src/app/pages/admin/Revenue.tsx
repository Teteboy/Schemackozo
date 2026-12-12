import { useMemo } from "react";
import { Async, Card, DataTable, Empty, PageHeader, Stat, StatusPill, useFetch, useFmt, useT, Pill } from "../../kit";
import { BarChart, Donut, LineChart } from "../../charts";

export default function AdminRevenue() {
  const { t, lang } = useT();
  const f = useFmt();
  const inv = useFetch<any[]>("/invoices");
  const clients = useFetch<any[]>("/clients");
  const stats = useFetch<any>("/dashboard/admin");
  const m = useMemo(() => {
    const rows = inv.data ?? [];
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); months.push(d.toISOString().slice(0, 7)); }
    const key = (d?: string) => (d ? new Date(d).toISOString().slice(0, 7) : "");
    const billed = months.map((k) => rows.filter((i) => key(i.created_at) === k).reduce((a, i) => a + i.amount, 0));
    const paid = months.map((k) => rows.filter((i) => i.status === "paid" && key(i.paid_at) === k).reduce((a, i) => a + i.amount, 0));
    const now = Date.now();
    const unpaid = rows.filter((i) => i.status === "sent" || i.status === "overdue");
    const aging = [["0–15 j", 0, 15], ["16–30 j", 16, 30], ["31–60 j", 31, 60], ["60 j +", 61, 9999]].map(([label, a, b]) => ({ label: label as string, value: unpaid.filter((i) => { const days = Math.floor((now - new Date(i.due_date ?? i.created_at).getTime()) / 86400000); return days >= (a as number) && days <= (b as number); }).reduce((s, i) => s + i.amount, 0) }));
    const byClient = Object.entries(rows.filter((i) => i.status === "paid").reduce((a: Record<string, number>, i) => ({ ...a, [i.client_id]: (a[i.client_id] ?? 0) + i.amount }), {})).map(([id, v]) => ({ id, name: clients.data?.find((c) => c.id === id)?.company_name ?? "—", total: v as number })).sort((a, b) => b.total - a.total).slice(0, 8);
    const plans = Object.entries((clients.data ?? []).filter((c) => c.status === "active").reduce((a: Record<string, number>, c) => ({ ...a, [c.plan]: (a[c.plan] ?? 0) + c.mrr }), {})).map(([label, value]) => ({ label, value: value as number }));
    return { months, billed, paid, aging, byClient, plans, unpaid };
  }, [inv.data, clients.data]);
  const labels = m.months.map((k) => new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { month: "short" }).format(new Date(k + "-01")));
  return (
    <>
      <PageHeader title={t("Revenus", "Revenue")} sub={t("Facturation, encaissements, créances et revenu récurrent.", "Billing, collections, receivables and recurring revenue.")} />
      <Async state={stats}>{(s) => (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="MRR" value={f.money(s.mrr)} icon="ri-repeat-line" tone="vert" hint={`ARR ≈ ${f.money(s.mrr * 12)}`} />
            <Stat label={t("Encaissé (total)", "Collected (total)")} value={f.money(s.totalRevenue)} icon="ri-money-dollar-circle-line" />
            <Stat label={t("Créances", "Receivables")} value={f.money(m.unpaid.reduce((a, i) => a + i.amount, 0))} icon="ri-time-line" tone="ambre" hint={`${m.unpaid.length} ${t("factures", "invoices")}`} />
            <Stat label={t("Clients actifs", "Active clients")} value={(clients.data ?? []).filter((c) => c.status === "active").length} icon="ri-building-line" tone="violet" />
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2" title={t("Facturé et encaissé (6 mois)", "Billed and collected (6 months)")}><LineChart labels={labels} format={f.money} series={[{ name: t("Facturé", "Billed"), values: m.billed }, { name: t("Encaissé", "Collected"), values: m.paid, color: "#1F9D6B" }]} /></Card>
            <Card title={t("MRR par formule", "MRR by plan")}>{m.plans.length ? <Donut data={m.plans} center={{ value: f.num(m.plans.reduce((a, p) => a + p.value, 0) / 1000) + "k", label: "MRR" }} /> : <Empty title={t("Aucune donnée", "No data")} />}</Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title={t("Ancienneté des créances", "Receivables aging")}><BarChart data={m.aging} format={f.money} color="#C4570A" /></Card>
            <Card pad={false} title={t("Meilleurs clients (encaissé)", "Top clients (collected)")}><DataTable rows={m.byClient} pageSize={8} columns={[{ key: "name", header: "Client", render: (r: any) => <span className="font-semibold text-encre-900">{r.name}</span> }, { key: "total", header: t("Encaissé", "Collected"), align: "right", render: (r: any) => f.money(r.total) }]} empty={<Empty title={t("Aucun paiement", "No payments")} />} /></Card>
          </div>
          <Card pad={false} title={t("Factures en attente", "Pending invoices")}><DataTable rows={m.unpaid} columns={[{ key: "number", header: "N°", render: (r) => <span className="font-semibold text-encre-900">{r.number}</span> }, { key: "client", header: "Client", render: (r) => clients.data?.find((c) => c.id === r.client_id)?.company_name ?? "—" }, { key: "amount", header: t("Montant", "Amount"), align: "right", render: (r) => f.money(r.amount) }, { key: "due", header: t("Échéance", "Due"), render: (r) => f.date(r.due_date) }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> }]} empty={<Empty icon="ri-check-double-line" title={t("Aucune créance", "No receivables")} />} /></Card>
          <p className="text-xs text-encre-500"><Pill tone="azur">{t("Note", "Note")}</Pill> {t("Les montants sont ceux des factures enregistrées dans le système.", "Amounts come from invoices recorded in the system.")}</p>
        </div>
      )}</Async>
    </>
  );
}
