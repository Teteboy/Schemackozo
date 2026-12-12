import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Avatar, Button, Card, DataTable, Drawer, Dl, Empty, exportCsv, FormModal, PageHeader, SearchBox, Segmented, StatusPill, useAction, useConfirm, useFetch, useFmt, useT, inputCls, STATUS } from "../../kit";

const COLS = ["new", "contacted", "proposal", "won", "lost"];

export function NotesPanel({ type, id }: { type: "lead" | "client" | "project"; id: string }) {
  const { t, lang } = useT();
  const f = useFmt();
  const st = useFetch<any[]>(`/os/notes?entity_type=${type}&entity_id=${id}`);
  const { run, busy } = useAction();
  const [body, setBody] = useState("");
  return (
    <div>
      <form className="mb-4" onSubmit={async (e) => { e.preventDefault(); if (!body.trim()) return; if (await run(() => api.post("/os/notes", { entity_type: type, entity_id: id, body }))) { setBody(""); st.reload(); } }}>
        <textarea className={`${inputCls} mt-0`} rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={t("Ajouter une note interne…", "Add an internal note…")} />
        <div className="mt-2 flex justify-end"><Button type="submit" size="sm" disabled={busy || !body.trim()}>{t("Ajouter", "Add")}</Button></div>
      </form>
      <ul className="space-y-3">{(st.data ?? []).map((n) => (
        <li key={n.id} className="rounded-xl border border-trait bg-brume/60 p-3.5"><p className="flex items-center gap-2 text-xs text-encre-500"><Avatar name={n.author_name} size={20} /><span className="font-semibold text-encre-900">{n.author_name ?? "—"}</span>{f.ago(n.created_at)}
          <button className="ml-auto text-encre-300 hover:text-red-600" aria-label={t("Supprimer", "Delete")} onClick={async () => { await run(() => api.delete(`/os/notes/${n.id}`)); st.reload(); }}><i className="ri-delete-bin-line" aria-hidden /></button></p><p className="mt-1.5 whitespace-pre-line text-sm text-encre-900">{n.body}</p></li>
      ))}{st.data?.length === 0 && <li className="text-sm text-encre-500">{t("Aucune note.", "No notes.")}</li>}</ul>
    </div>
  );
}

export function LeadsBoard({ basePath = "/admin" }: { basePath?: string }) {
  const { t, lang } = useT();
  const f = useFmt();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/leads");
  const team = useFetch<any[]>("/users/team");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [view, setView] = useState<"board" | "table">("board");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<any | null>(null);
  const [create, setCreate] = useState(false);
  const [convert, setConvert] = useState(false);
  const [drag, setDrag] = useState<string | null>(null);
  useEffect(() => { if (params.get("new")) { setCreate(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const rows = (st.data ?? []).filter((l) => !q || `${l.name} ${l.company} ${l.email} ${l.service_interest}`.toLowerCase().includes(q.toLowerCase()));
  const setStatus = async (l: any, status: string) => { if (l.status === status) return; if (await run(() => api.patch(`/leads/${l.id}`, { status }))) { st.reload(); setSel((s: any) => (s && s.id === l.id ? { ...s, status } : s)); } };
  const assignee = (id: string) => team.data?.find((u) => u.id === id)?.full_name;
  const fields = [{ name: "name", label: t("Nom", "Name"), required: true }, { name: "email", label: "E-mail", type: "email" as const, required: true }, { name: "phone", label: t("Téléphone", "Phone") }, { name: "company", label: t("Organisation", "Company") }, { name: "service_interest", label: t("Service", "Service") }, { name: "budget", label: "Budget" }, { name: "message", label: "Message", type: "textarea" as const }];
  return (
    <>
      <PageHeader title={t("Prospects", "Leads")} sub={t("Suivez chaque demande entrante du premier contact à la signature.", "Track every inbound request from first contact to signature.")}
        actions={<><Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("prospects", rows.map((l) => ({ nom: l.name, email: l.email, telephone: l.phone, organisation: l.company, service: l.service_interest, budget: l.budget, statut: l.status, date: l.created_at })))}>CSV</Button><Button icon="ri-add-line" onClick={() => setCreate(true)}>{t("Nouveau prospect", "New lead")}</Button></>} />
      <div className="mb-4 flex flex-wrap items-center gap-3"><SearchBox value={q} onChange={setQ} /><Segmented value={view} onChange={setView} options={[{ value: "board", label: <><i className="ri-layout-column-line" aria-hidden /> {t("Tableau", "Board")}</> }, { value: "table", label: <><i className="ri-table-line" aria-hidden /> {t("Liste", "List")}</> }]} /></div>
      <Async state={st}>{() => view === "board" ? (
        <div className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-3 xl:grid-cols-5">
          {COLS.map((c) => {
            const items = rows.filter((l) => l.status === c);
            return (
              <div key={c} onDragOver={(e) => e.preventDefault()} onDrop={() => { const l = rows.find((x) => x.id === drag); if (l) setStatus(l, c); setDrag(null); }} className="min-w-[230px] rounded-2xl bg-slate-100/80 p-3">
                <div className="mb-3 flex items-center justify-between px-1"><StatusPill value={c} /><span className="text-xs font-semibold text-encre-500">{items.length}</span></div>
                <ul className="space-y-2.5">{items.map((l) => (
                  <li key={l.id} draggable onDragStart={() => setDrag(l.id)} onClick={() => setSel(l)} className="cursor-grab rounded-xl border border-trait bg-white p-3.5 shadow-n1 hover:border-azur-600 active:cursor-grabbing">
                    <p className="font-semibold text-encre-900">{l.name}</p>{l.company && <p className="text-xs text-encre-500">{l.company}</p>}
                    {l.service_interest && <p className="mt-2 text-xs text-azur-800">{l.service_interest}</p>}
                    <div className="mt-2 flex items-center justify-between text-xs text-encre-500"><span>{f.ago(l.created_at)}</span>{l.budget && <span className="font-semibold">{l.budget}</span>}</div>
                    <label className="sr-only" htmlFor={`m-${l.id}`}>{t("Déplacer vers", "Move to")}</label>
                    <select id={`m-${l.id}`} onClick={(e) => e.stopPropagation()} value={l.status} onChange={(e) => setStatus(l, e.target.value)} className="mt-2 w-full rounded border border-trait bg-white py-1 text-xs md:hidden">{COLS.map((x) => <option key={x} value={x}>{STATUS[x][lang]}</option>)}</select>
                  </li>))}
                  {items.length === 0 && <li className="rounded-xl border border-dashed border-trait-fort p-4 text-center text-xs text-encre-500">{t("Déposez une carte ici", "Drop a card here")}</li>}</ul>
              </div>
            );
          })}
        </div>
      ) : (
        <Card pad={false}><DataTable rows={rows} onRowClick={setSel} columns={[
          { key: "name", header: t("Nom", "Name"), sort: (r) => r.name, render: (r) => <span className="font-semibold text-encre-900">{r.name}</span> },
          { key: "company", header: t("Organisation", "Company"), sort: (r) => r.company ?? "" }, { key: "service_interest", header: "Service" },
          { key: "budget", header: "Budget" }, { key: "status", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
          { key: "created_at", header: "Date", sort: (r) => r.created_at, render: (r) => f.date(r.created_at) },
        ]} empty={<Empty icon="ri-user-search-line" title={t("Aucun prospect", "No leads")} />} /></Card>
      )}</Async>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name} width="max-w-2xl"
        footer={sel && <><Button variant="danger" icon="ri-delete-bin-line" onClick={async () => { if (await confirm(t("Supprimer ce prospect ?", "Delete this lead?"))) { if (await run(() => api.delete(`/leads/${sel.id}`), t("Prospect supprimé", "Lead deleted"))) { setSel(null); st.reload(); } } }}>{t("Supprimer", "Delete")}</Button>{!sel.converted_client_id && <Button icon="ri-user-add-line" onClick={() => setConvert(true)}>{t("Convertir en client", "Convert to client")}</Button>}</>}>
        {sel && <div className="space-y-6">
          <Dl items={[["E-mail", <a className="text-azur-700" href={`mailto:${sel.email}`}>{sel.email}</a>], [t("Téléphone", "Phone"), sel.phone], [t("Organisation", "Company"), sel.company], ["Service", sel.service_interest], ["Budget", sel.budget], [t("Reçu", "Received"), f.dateTime(sel.created_at)], [t("Client lié", "Linked client"), sel.converted_client_id ? t("Oui", "Yes") : t("Non", "No")]]} />
          {sel.message && <div><p className="text-xs font-semibold uppercase tracking-wide text-encre-500">Message</p><p className="mt-1 whitespace-pre-line rounded-xl bg-brume p-4 text-sm text-encre-900">{sel.message}</p></div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-encre-900">{t("Statut", "Status")}<select className={inputCls} value={sel.status} onChange={(e) => setStatus(sel, e.target.value)}>{COLS.map((x) => <option key={x} value={x}>{STATUS[x][lang]}</option>)}</select></label>
            <label className="block text-sm font-semibold text-encre-900">{t("Responsable", "Owner")}<select className={inputCls} value={sel.assigned_to ?? ""} onChange={async (e) => { if (await run(() => api.patch(`/leads/${sel.id}`, { assigned_to: e.target.value }), t("Responsable mis à jour", "Owner updated"))) { setSel({ ...sel, assigned_to: e.target.value || null }); st.reload(); } }}><option value="">—</option>{team.data?.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}</select></label>
          </div>
          {sel.assigned_to && <p className="text-xs text-encre-500">{t("Suivi par", "Handled by")} {assignee(sel.assigned_to)}</p>}
          <div><h3 className="mb-3 font-manrope font-extrabold text-encre-900">{t("Notes internes", "Internal notes")}</h3><NotesPanel type="lead" id={sel.id} /></div>
        </div>}
      </Drawer>
      <FormModal open={create} onClose={() => setCreate(false)} title={t("Nouveau prospect", "New lead")} fields={fields}
        onSubmit={async (v) => { const r = await run(() => api.post("/leads", Object.fromEntries(Object.entries(v).filter(([, x]) => x !== ""))), t("Prospect créé", "Lead created")); if (r) st.reload(); return !!r; }} />
      <FormModal open={convert} onClose={() => setConvert(false)} size="sm" title={t("Convertir en client", "Convert to client")}
        fields={[{ name: "plan", label: t("Formule", "Plan"), type: "select", required: true, options: ["starter", "growth", "enterprise"].map((x) => ({ value: x, label: x })) }, { name: "mrr", label: t("Revenu mensuel (FCFA)", "Monthly revenue (XAF)"), type: "number", required: true, min: 0 }]}
        initial={{ plan: "growth", mrr: 149000 }}
        onSubmit={async (v) => { const r = await run(() => api.post(`/leads/${sel.id}/convert`, { plan: v.plan, mrr: Number(v.mrr) }), t("Client créé", "Client created")); if (r) { setSel(null); st.reload(); } return !!r; }} />
      {node}
    </>
  );
}
export default function AdminLeads() { return <LeadsBoard />; }
