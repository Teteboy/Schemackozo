import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Empty, exportCsv, IconButton, inputCls, Modal, PageHeader, SearchBox, SelectBox, Stat, StatusPill, useAction, useConfirm, useFetch, useFmt, useT, isoDay } from "../../kit";
import { InvoiceModal } from "../../shared";

interface Item { label: string; description?: string; quantity: number; unit_amount: number }

export function InvoiceEditor({ open, onClose, onSaved, invoice, clients, prefix }: { open: boolean; onClose: () => void; onSaved: () => void; invoice?: any; clients: any[]; prefix: string }) {
  const { t } = useT();
  const f = useFmt();
  const { run, busy } = useAction();
  const [client_id, setClient] = useState("");
  const [number, setNumber] = useState("");
  const [description, setDescription] = useState("");
  const [due, setDue] = useState("");
  const [status, setStatus] = useState("draft");
  const [items, setItems] = useState<Item[]>([{ label: "", quantity: 1, unit_amount: 0 }]);
  useEffect(() => {
    if (!open) return;
    setClient(invoice?.client_id ?? clients[0]?.id ?? "");
    setNumber(invoice?.number ?? `${prefix}-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`);
    setDescription(invoice?.description ?? "");
    setDue(invoice?.due_date ? isoDay(new Date(invoice.due_date)) : isoDay(new Date(Date.now() + 15 * 86400000)));
    setStatus(invoice?.status ?? "draft");
    setItems(invoice?.items?.length ? invoice.items.map((i: any) => ({ label: i.label, description: i.description ?? "", quantity: i.quantity, unit_amount: i.unit_amount })) : [{ label: "", quantity: 1, unit_amount: 0 }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, invoice]);
  const total = useMemo(() => items.reduce((a, i) => a + Math.round(i.quantity * i.unit_amount), 0), [items]);
  const upd = (k: number, patch: Partial<Item>) => setItems((x) => x.map((it, i) => (i === k ? { ...it, ...patch } : it)));
  const save = async () => {
    const clean = items.filter((i) => i.label.trim()).map((i) => ({ label: i.label, description: i.description || undefined, quantity: Math.max(1, Math.round(i.quantity)), unit_amount: Math.round(i.unit_amount), amount: Math.round(i.quantity * i.unit_amount) }));
    const body = { client_id, number, description: description || undefined, amount: clean.reduce((a, i) => a + i.amount, 0), status, due_date: due ? new Date(due).toISOString() : undefined, items: clean };
    const r = await run(() => (invoice ? api.patch(`/invoices/${invoice.id}`, body) : api.post("/invoices", body)), invoice ? t("Facture mise à jour", "Invoice updated") : t("Facture créée", "Invoice created"));
    if (r) { onSaved(); onClose(); }
  };
  return (
    <Modal open={open} onClose={onClose} size="xl" title={invoice ? `${t("Modifier", "Edit")} ${invoice.number}` : t("Nouvelle facture", "New invoice")}
      footer={<><Button variant="secondary" onClick={onClose}>{t("Annuler", "Cancel")}</Button><Button disabled={busy || !client_id || !items.some((i) => i.label.trim())} onClick={save}>{t("Enregistrer", "Save")}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="block text-sm font-semibold text-encre-900 sm:col-span-2">Client<select className={inputCls} value={client_id} onChange={(e) => setClient(e.target.value)}>{clients.map((c) => <option key={c.id} value={c.id}>{c.company_name}</option>)}</select></label>
        <label className="block text-sm font-semibold text-encre-900">{t("Numéro", "Number")}<input className={inputCls} value={number} onChange={(e) => setNumber(e.target.value)} disabled={!!invoice} /></label>
        <label className="block text-sm font-semibold text-encre-900">{t("Échéance", "Due date")}<input type="date" className={inputCls} value={due} onChange={(e) => setDue(e.target.value)} /></label>
        <label className="block text-sm font-semibold text-encre-900 sm:col-span-3">{t("Objet", "Description")}<input className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <label className="block text-sm font-semibold text-encre-900">{t("Statut", "Status")}<select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>{["draft", "sent", "paid", "overdue"].map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
      </div>
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between"><h3 className="font-manrope font-extrabold text-encre-900">{t("Lignes", "Line items")}</h3><Button size="sm" variant="secondary" icon="ri-add-line" onClick={() => setItems([...items, { label: "", quantity: 1, unit_amount: 0 }])}>{t("Ajouter", "Add")}</Button></div>
        <div className="space-y-3">{items.map((it, k) => (
          <div key={k} className="grid gap-2 rounded-xl border border-trait p-3 sm:grid-cols-[1fr_80px_150px_130px_32px] sm:items-center">
            <input aria-label={t("Désignation", "Item")} className={`${inputCls} mt-0`} placeholder={t("Désignation", "Item")} value={it.label} onChange={(e) => upd(k, { label: e.target.value })} />
            <input aria-label={t("Quantité", "Quantity")} type="number" min={1} className={`${inputCls} mt-0`} value={it.quantity} onChange={(e) => upd(k, { quantity: Number(e.target.value) })} />
            <input aria-label={t("Prix unitaire", "Unit price")} type="number" min={0} className={`${inputCls} mt-0`} value={it.unit_amount} onChange={(e) => upd(k, { unit_amount: Number(e.target.value) })} />
            <p className="text-right text-sm font-semibold text-encre-900">{f.money(Math.round(it.quantity * it.unit_amount))}</p>
            <IconButton icon="ri-delete-bin-line" label={t("Retirer", "Remove")} tone="danger" onClick={() => setItems(items.length > 1 ? items.filter((_, i) => i !== k) : items)} />
          </div>))}</div>
        <p className="mt-4 text-right font-manrope text-xl font-extrabold text-encre-900">Total : {f.money(total)}</p>
      </div>
    </Modal>
  );
}

export default function AdminInvoices() {
  const { t } = useT();
  const f = useFmt();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/invoices");
  const clients = useFetch<any[]>("/clients");
  const settings = useFetch<any>("/os/settings");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ open: boolean; invoice?: any }>({ open: false });
  useEffect(() => { if (params.get("new")) { setEdit({ open: true }); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const cname = (id: string) => clients.data?.find((c) => c.id === id)?.company_name ?? "—";
  const all = st.data ?? [];
  const rows = all.filter((i) => (!q || `${i.number} ${cname(i.client_id)}`.toLowerCase().includes(q.toLowerCase())) && (!status || i.status === status));
  const sum = (s: string[]) => all.filter((i) => s.includes(i.status)).reduce((a, i) => a + i.amount, 0);
  const late = all.filter((i) => i.status === "overdue" || (i.status === "sent" && i.due_date && new Date(i.due_date) < new Date()));
  const openEdit = async (id: string) => { const r = await api.get(`/invoices/${id}`); setEdit({ open: true, invoice: r.data.data }); };
  return (
    <>
      <PageHeader title={t("Factures", "Invoices")} sub={t("Émettez, envoyez et suivez les paiements de vos clients.", "Issue, send and track client payments.")}
        actions={<><Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("factures", rows.map((i) => ({ numero: i.number, client: cname(i.client_id), montant: i.amount, statut: i.status, echeance: i.due_date, payee_le: i.paid_at })))}>CSV</Button><Button icon="ri-add-line" onClick={() => setEdit({ open: true })}>{t("Nouvelle facture", "New invoice")}</Button></>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t("Encaissé", "Collected")} value={f.money(sum(["paid"]))} icon="ri-check-double-line" tone="vert" />
        <Stat label={t("En attente", "Outstanding")} value={f.money(sum(["sent"]))} icon="ri-time-line" tone="ambre" />
        <Stat label={t("En retard", "Overdue")} value={f.money(sum(["overdue"]) + late.filter((i) => i.status === "sent").reduce((a, i) => a + i.amount, 0))} icon="ri-alarm-warning-line" tone="rouge" hint={`${late.length} ${t("factures", "invoices")}`} />
        <Stat label={t("Brouillons", "Drafts")} value={all.filter((i) => i.status === "draft").length} icon="ri-draft-line" tone="gris" />
      </div>
      <div className="mb-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} /><SelectBox label={t("Statut", "Status")} value={status} onChange={setStatus} options={[{ value: "", label: t("Tous les statuts", "All statuses") }, ...["draft", "sent", "paid", "overdue"].map((s) => ({ value: s, label: s }))]} /></div>
      <Card pad={false}><Async state={st}>{() => <DataTable rows={rows} onRowClick={(r) => setView(r.id)} columns={[
        { key: "number", header: "N°", sort: (r) => r.number, render: (r) => <span className="font-semibold text-encre-900">{r.number}</span> },
        { key: "client", header: "Client", sort: (r) => cname(r.client_id), render: (r) => cname(r.client_id) },
        { key: "amount", header: t("Montant", "Amount"), align: "right", sort: (r) => r.amount, render: (r) => f.money(r.amount) },
        { key: "due", header: t("Échéance", "Due"), sort: (r) => r.due_date ?? "", render: (r) => f.date(r.due_date) },
        { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
        { key: "act", header: "", align: "right", render: (r) => <span className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => openEdit(r.id)} /><IconButton icon="ri-delete-bin-line" label={t("Supprimer", "Delete")} tone="danger" onClick={async () => { if (await confirm(t("Supprimer cette facture ?", "Delete this invoice?"))) { if (await run(() => api.delete(`/invoices/${r.id}`), t("Facture supprimée", "Invoice deleted"))) st.reload(); } }} /></span> },
      ]} empty={<Empty icon="ri-bill-line" title={t("Aucune facture", "No invoices")} action={<Button onClick={() => setEdit({ open: true })}>{t("Créer une facture", "Create an invoice")}</Button>} />} />}</Async></Card>
      <InvoiceModal id={view} onClose={() => setView(null)} onChanged={st.reload} canManage />
      <InvoiceEditor open={edit.open} invoice={edit.invoice} clients={clients.data ?? []} prefix={settings.data?.billing?.invoice_prefix ?? "INV"} onClose={() => setEdit({ open: false })} onSaved={st.reload} />
      {node}
    </>
  );
}
