import { useState } from "react";
import { Async, Button, Card, DataTable, Dl, Empty, PageHeader, Segmented, Stat, StatusPill, useFetch, useFmt, useT } from "../../kit";
import { InvoiceModal } from "../../shared";

export default function PortalBilling() {
  const { t } = useT();
  const f = useFmt();
  const inv = useFetch<any[]>("/invoices");
  const dash = useFetch<any>("/dashboard/client");
  const [filter, setFilter] = useState<"all" | "due" | "paid">("all");
  const [open, setOpen] = useState<string | null>(null);
  const all = inv.data ?? [];
  const rows = all.filter((i) => filter === "all" || (filter === "paid" ? i.status === "paid" : i.status === "sent" || i.status === "overdue"));
  const paid = all.filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0);
  const due = all.filter((i) => i.status === "sent" || i.status === "overdue").reduce((a, i) => a + i.amount, 0);
  const sub = dash.data?.subscription;
  return (
    <>
      <PageHeader title={t("Facturation", "Billing")} sub={t("Vos factures, paiements et abonnement.", "Your invoices, payments and subscription.")} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label={t("Reste à payer", "Outstanding")} value={f.money(due)} icon="ri-time-line" tone={due ? "ambre" : "gris"} />
        <Stat label={t("Total réglé", "Total paid")} value={f.money(paid)} icon="ri-check-double-line" tone="vert" />
        <Stat label={t("Factures", "Invoices")} value={all.length} icon="ri-bill-line" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card pad={false} title={t("Factures", "Invoices")} actions={<Segmented value={filter} onChange={setFilter} options={[{ value: "all", label: t("Toutes", "All") }, { value: "due", label: t("À payer", "Due") }, { value: "paid", label: t("Payées", "Paid") }]} />}>
          <Async state={inv}>{() => <DataTable rows={rows} onRowClick={(r) => setOpen(r.id)} columns={[
            { key: "number", header: "N°", sort: (r) => r.number, render: (r) => <span className="font-semibold text-encre-900">{r.number}</span> },
            { key: "description", header: t("Objet", "Description"), render: (r) => <span className="line-clamp-1">{r.description || "—"}</span> },
            { key: "amount", header: t("Montant", "Amount"), align: "right", sort: (r) => r.amount, render: (r) => f.money(r.amount) },
            { key: "due", header: t("Échéance", "Due"), sort: (r) => r.due_date ?? "", render: (r) => f.date(r.due_date) },
            { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
          ]} empty={<Empty icon="ri-bill-line" title={t("Aucune facture", "No invoices")} />} />}</Async>
        </Card>
        <div className="space-y-6">
          <Card title={t("Abonnement", "Subscription")}>{sub ? <Dl items={[[t("Formule", "Plan"), <span className="capitalize">{sub.plan}</span>], [t("Statut", "Status"), <StatusPill value={sub.status} />], [t("Montant", "Amount"), f.money(sub.amount)], [t("Cycle", "Cycle"), sub.billing_cycle === "annual" ? t("Annuel", "Annual") : t("Mensuel", "Monthly")], [t("Prochaine échéance", "Next renewal"), f.date(sub.current_period_end)]]} /> : <p className="text-sm text-encre-500">{t("Aucun abonnement actif.", "No active subscription.")}</p>}</Card>
          <Card title={t("Moyens de paiement", "Payment methods")}>
            <ul className="space-y-2 text-sm text-encre-700">{["Orange Money", "MTN MoMo", t("Virement bancaire", "Bank transfer"), t("Carte bancaire", "Bank card")].map((m) => <li key={m} className="flex items-center gap-2"><i className="ri-checkbox-circle-line text-emerald-600" aria-hidden />{m}</li>)}</ul>
            <p className="mt-3 text-xs text-encre-500">{t("Indiquez le numéro de facture en référence. Votre paiement est confirmé par notre équipe sous 24 h.", "Quote the invoice number as reference. Our team confirms your payment within 24 h.")}</p>
            <Button className="mt-4 w-full" variant="secondary" icon="ri-mail-line" onClick={() => (window.location.href = "mailto:info@schemackozo.com?subject=Paiement%20facture")}>{t("Signaler un paiement", "Report a payment")}</Button>
          </Card>
        </div>
      </div>
      <InvoiceModal id={open} onClose={() => setOpen(null)} />
    </>
  );
}
