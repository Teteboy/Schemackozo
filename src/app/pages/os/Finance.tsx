import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Button, Card, DataTable, Empty, exportCsv, FormModal, IconButton, PageHeader, Segmented, Stat, StatusPill, STATUS, useAction, useConfirm, useFetch, useFmt, useT, isoDay } from "../../kit";
import { Donut, LineChart } from "../../charts";
import { useSite } from "@/site/lang";

const CATS = ["logiciel", "infrastructure", "salaires", "marketing", "deplacement", "materiel", "formation", "autre"];

export default function OsFinance() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const { user } = useAuth() as any;
  const admin = user?.role === "admin";
  const [params, setParams] = useSearchParams();
  const exp = useFetch<any[]>("/os/expenses");
  const rep = useFetch<any>(admin ? "/os/reports" : null);
  const projects = useFetch<any[]>("/projects");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [flt, setFlt] = useState<"all" | "pending" | "approved" | "paid">("all");
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const review = async (id: string, status: string) => { if (await run(() => api.patch(`/os/expenses/${id}/review`, { status }), t("Dépense mise à jour", "Expense updated"))) exp.reload(); };
  return (
    <>
      <PageHeader title="Finance" sub={t("Dépenses, validations et vision revenus / charges.", "Expenses, approvals and revenue vs costs.")}
        actions={<><Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("depenses", (exp.data ?? []).map((r) => ({ date: r.date, libelle: r.label, categorie: r.category, montant: r.amount, fournisseur: r.vendor, statut: r.status })))}>CSV</Button>{admin && <Link to="/admin/invoices" className="inline-flex items-center gap-2 rounded-lg border border-trait-fort bg-white px-4 py-2.5 text-sm font-semibold hover:border-azur-600"><i className="ri-file-list-3-line" aria-hidden />{t("Factures", "Invoices")}</Link>}<Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Nouvelle dépense", "New expense")}</Button></>} />
      <Async state={exp}>{(rows) => {
        const counted = rows.filter((r) => r.status === "approved" || r.status === "paid");
        const total = counted.reduce((a, r) => a + r.amount, 0);
        const pending = rows.filter((r) => r.status === "pending");
        const cats = Object.entries(counted.reduce((a: Record<string, number>, r) => ({ ...a, [r.category]: (a[r.category] ?? 0) + r.amount }), {})).map(([label, value]) => ({ label, value: value as number }));
        const shown = flt === "all" ? rows : rows.filter((r) => r.status === flt);
        const r = rep.data;
        const months = r ? Array.from(new Set([...r.revenueByMonth.map((x: any) => x.month), ...r.expensesByMonth.map((x: any) => x.month)])).sort() as string[] : [];
        const val = (list: any[], m: string) => list.find((x) => x.month === m)?.total ?? 0;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3"><Stat label={t("Dépenses validées", "Approved expenses")} value={f.money(total)} icon="ri-bank-card-line" tone="ambre" /><Stat label={t("En attente de validation", "Awaiting approval")} value={pending.length} hint={f.money(pending.reduce((a, x) => a + x.amount, 0))} icon="ri-hourglass-line" /><Stat label={t("Ce mois-ci", "This month")} value={f.money(counted.filter((x) => String(x.date).slice(0, 7) === isoDay().slice(0, 7)).reduce((a, x) => a + x.amount, 0))} icon="ri-calendar-line" tone="violet" /></div>
            {admin && r && months.length > 0 && <Card title={t("Revenus et dépenses", "Revenue and expenses")}><LineChart labels={months.map((m) => m.slice(2))} format={f.money} series={[{ name: t("Revenus", "Revenue"), values: months.map((m) => val(r.revenueByMonth, m)) }, { name: t("Dépenses", "Expenses"), values: months.map((m) => val(r.expensesByMonth, m)), color: "#C4570A" }]} /></Card>}
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={t("Par catégorie", "By category")}>{cats.length ? <Donut data={cats} size={140} /> : <Empty title={t("Aucune dépense validée", "No approved expenses")} />}</Card>
              <Card pad={false} className="xl:col-span-2" title={<Segmented value={flt} onChange={setFlt} options={[{ value: "all", label: t("Toutes", "All") }, { value: "pending", label: t("En attente", "Pending") }, { value: "approved", label: t("Approuvées", "Approved") }, { value: "paid", label: t("Payées", "Paid") }]} />}>
                <DataTable rows={shown} empty={<Empty icon="ri-bank-card-line" title={t("Aucune dépense", "No expenses")} />} columns={[
                  { key: "d", header: "Date", sort: (x) => x.date, render: (x) => f.date(x.date) },
                  { key: "l", header: t("Libellé", "Label"), render: (x) => <div><div className="font-semibold text-encre-900">{x.label}</div><div className="text-xs text-encre-500">{x.vendor ?? ""}</div></div> },
                  { key: "c", header: t("Catégorie", "Category"), render: (x) => x.category },
                  { key: "a", header: t("Montant", "Amount"), sort: (x) => x.amount, align: "right" as const, render: (x) => <span className="font-semibold">{f.money(x.amount)}</span> },
                  { key: "s", header: t("Statut", "Status"), render: (x) => <StatusPill value={x.status} /> },
                  { key: "x", header: "", align: "right" as const, render: (x) => (
                    <div className="flex justify-end gap-1">
                      {admin && x.status === "pending" && <><IconButton icon="ri-check-line" label={t("Approuver", "Approve")} onClick={() => review(x.id, "approved")} /><IconButton icon="ri-close-line" tone="danger" label={t("Refuser", "Reject")} onClick={() => review(x.id, "rejected")} /></>}
                      {admin && x.status === "approved" && <IconButton icon="ri-money-dollar-circle-line" label={t("Marquer payée", "Mark paid")} onClick={() => review(x.id, "paid")} />}
                      {(x.submitted_by === user?.id || admin) && x.status === "pending" && <IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setEdit(x)} />}
                      {(x.submitted_by === user?.id || admin) && <IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cette dépense ?", "Delete this expense?"))) { if (await run(() => api.delete(`/os/expenses/${x.id}`))) exp.reload(); } }} />}
                    </div>) },
                ]} />
              </Card>
            </div>
          </div>);
      }}</Async>
      <FormModal open={open || !!edit} onClose={() => { setOpen(false); setEdit(null); }} title={edit ? t("Modifier la dépense", "Edit expense") : t("Nouvelle dépense", "New expense")} initial={edit ? { ...edit, date: String(edit.date).slice(0, 10) } : { date: isoDay(), category: "autre" }}
        fields={[{ name: "label", label: t("Libellé", "Label"), required: true, span: 2 }, { name: "amount", label: t("Montant (FCFA)", "Amount (XAF)"), type: "number", required: true, min: 0 }, { name: "date", label: "Date", type: "date", required: true }, { name: "category", label: t("Catégorie", "Category"), type: "select", required: true, options: CATS.map((c) => ({ value: c, label: c })) }, { name: "vendor", label: t("Fournisseur", "Vendor") }, { name: "project_id", label: t("Projet", "Project"), type: "select", options: (projects.data ?? []).map((p) => ({ value: p.id, label: p.title })) }, { name: "receipt_url", label: t("Justificatif (URL)", "Receipt (URL)"), type: "url" }, { name: "notes", label: "Notes", type: "textarea", rows: 2 }]}
        onSubmit={async (v) => { const b = { label: v.label, amount: Number(v.amount), date: v.date, category: v.category, vendor: v.vendor || undefined, project_id: v.project_id || null, receipt_url: v.receipt_url || undefined, notes: v.notes || undefined }; const ok = await run(() => (edit ? api.patch(`/os/expenses/${edit.id}`, b) : api.post("/os/expenses", b)), t("Dépense enregistrée", "Expense saved")); if (ok) exp.reload(); return !!ok; }} />
      {node}
    </>
  );
}
