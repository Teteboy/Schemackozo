import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { LOGO } from "@/site/content";
import { Avatar, Async, Button, Card, Dl, Empty, FormModal, inputCls, Modal, Pill, Progress, Segmented, StatusPill, STATUS, useAction, useConfirm, useFetch, useFmt, useT, errMsg, useToast, Spinner } from "./kit";

/* ───────── Facture ───────── */
export function InvoiceModal({ id, onClose, onChanged, canManage }: { id: string | null; onClose: () => void; onChanged?: () => void; canManage?: boolean }) {
  const { t, lang } = useT();
  const f = useFmt();
  const st = useFetch<any>(id ? `/invoices/${id}` : null);
  const clients = useFetch<any[]>(id && canManage ? "/clients" : null);
  const { run, busy } = useAction();
  const [pay, setPay] = useState(false);
  const inv = st.data;
  const client = clients.data?.find((c) => c.id === inv?.client_id);
  const { data: settings } = useFetch<any>(id ? "/os/settings" : null);
  const methods: string[] = settings?.billing?.payment_methods ?? ["Orange Money", "MTN MoMo", "Virement bancaire", "Carte"];
  const act = async (fn: () => Promise<any>, ok: string) => { if (await run(fn, ok)) { st.reload(); onChanged?.(); } };
  return (
    <>
      <Modal open={!!id} onClose={onClose} size="lg" title={inv ? `${t("Facture", "Invoice")} ${inv.number}` : "…"}
        footer={inv && <>
          <Button variant="secondary" icon="ri-printer-line" onClick={() => window.print()}>{t("Imprimer / PDF", "Print / PDF")}</Button>
          {canManage && inv.status !== "paid" && <><Button variant="secondary" icon="ri-mail-send-line" disabled={busy} onClick={() => act(() => api.post(`/invoices/${inv.id}/send`), t("Facture envoyée au client", "Invoice sent to client"))}>{t("Envoyer", "Send")}</Button><Button icon="ri-check-double-line" onClick={() => setPay(true)}>{t("Enregistrer un paiement", "Record payment")}</Button></>}
        </>}>
        <Async state={st}>{() => inv && (
          <div className="print-area text-sm text-encre-700">
            <div className="flex items-start justify-between gap-4 border-b border-trait pb-5">
              <div className="flex items-center gap-3"><img src={LOGO} alt="" className="h-12 w-12 rounded-lg object-contain" /><div><p className="font-manrope text-lg font-extrabold text-encre-900">SCHEMACKOZO</p><p className="text-xs text-encre-500">Yaoundé, Cameroun · info@schemackozo.com</p></div></div>
              <div className="text-right"><p className="font-manrope text-xl font-extrabold text-encre-900">{inv.number}</p><StatusPill value={inv.status} /></div>
            </div>
            <div className="grid gap-4 py-5 sm:grid-cols-3">
              <div><p className="text-xs uppercase tracking-wide text-encre-500">{t("Facturé à", "Billed to")}</p><p className="font-semibold text-encre-900">{client?.company_name ?? t("Votre organisation", "Your organization")}</p></div>
              <div><p className="text-xs uppercase tracking-wide text-encre-500">{t("Émise le", "Issued")}</p><p className="font-semibold text-encre-900">{f.date(inv.created_at)}</p></div>
              <div><p className="text-xs uppercase tracking-wide text-encre-500">{t("Échéance", "Due")}</p><p className="font-semibold text-encre-900">{f.date(inv.due_date)}</p></div>
            </div>
            {inv.description && <p className="mb-4 text-encre-700">{inv.description}</p>}
            <table className="w-full text-left"><thead><tr className="border-b border-trait text-xs uppercase tracking-wide text-encre-500"><th className="py-2">{t("Désignation", "Item")}</th><th className="py-2 text-right">{t("Qté", "Qty")}</th><th className="py-2 text-right">{t("Prix unitaire", "Unit price")}</th><th className="py-2 text-right">{t("Montant", "Amount")}</th></tr></thead>
              <tbody>{(inv.items ?? []).map((i: any) => <tr key={i.id} className="border-b border-trait"><td className="py-2.5"><span className="font-semibold text-encre-900">{i.label}</span>{i.description && <span className="block text-xs text-encre-500">{i.description}</span>}</td><td className="py-2.5 text-right">{i.quantity}</td><td className="py-2.5 text-right">{f.num(i.unit_amount)}</td><td className="py-2.5 text-right font-semibold text-encre-900">{f.num(i.amount)}</td></tr>)}</tbody></table>
            <div className="mt-4 flex justify-end"><div className="w-64"><div className="flex justify-between border-t-2 border-encre-900 pt-3 font-manrope text-lg font-extrabold text-encre-900"><span>Total</span><span>{f.money(inv.amount)}</span></div></div></div>
            {inv.status === "paid" && <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-emerald-800">{t("Réglée le", "Paid on")} {f.date(inv.paid_at)}{inv.payment_method ? ` · ${inv.payment_method}` : ""}{inv.payment_reference ? ` · ${inv.payment_reference}` : ""}</p>}
            {inv.status !== "paid" && <p className="mt-5 rounded-lg bg-azur-50 p-3 text-azur-900">{t("Règlement par Orange Money, MTN MoMo, virement bancaire ou carte. Indiquez le numéro de facture en référence.", "Pay by Orange Money, MTN MoMo, bank transfer or card. Quote the invoice number as reference.")}</p>}
          </div>
        )}</Async>
      </Modal>
      <FormModal open={pay} onClose={() => setPay(false)} size="sm" title={t("Enregistrer un paiement", "Record payment")}
        fields={[{ name: "payment_method", label: t("Moyen de paiement", "Payment method"), type: "select", required: true, options: methods.map((m) => ({ value: m, label: m })) }, { name: "payment_reference", label: t("Référence de transaction", "Transaction reference") }]}
        initial={{ payment_method: methods[0] }}
        onSubmit={async (v) => { const r = await run(() => api.post(`/invoices/${id}/pay`, v), t("Paiement enregistré", "Payment recorded")); if (r) { st.reload(); onChanged?.(); } return !!r; }} />
    </>
  );
}

/* ───────── Fil de discussion d'un ticket ───────── */
export function TicketThread({ id, staff, backTo }: { id: string; staff?: boolean; backTo: string }) {
  const { t, lang } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const { user } = useAuth();
  const st = useFetch<any>(`/tickets/${id}`);
  const team = useFetch<any[]>(staff ? "/users/team" : null);
  const { run, busy } = useAction();
  const { confirm, node } = useConfirm();
  const [msg, setMsg] = useState("");
  const [internal, setInternal] = useState(false);
  const tk = st.data;
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;
    if (await run(() => api.post(`/tickets/${id}/replies`, { message: msg, is_internal: staff && internal }))) { setMsg(""); setInternal(false); st.reload(); }
  };
  const patch = async (data: object, ok: string) => { if (await run(() => api.patch(`/tickets/${id}`, data), ok)) st.reload(); };
  return (
    <Async state={st}>{() => tk && (
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-2"><StatusPill value={tk.status} /><StatusPill value={tk.priority} /><span className="text-xs text-encre-500">#{String(tk.id).slice(0, 8)} · {f.dateTime(tk.created_at)}</span></div>
            <h2 className="mt-3 font-manrope text-xl font-extrabold text-encre-900">{tk.subject}</h2>
            <p className="mt-3 whitespace-pre-line text-encre-700">{tk.message}</p>
          </Card>
          <ol className="space-y-3" aria-label={t("Échanges", "Conversation")}>
            {(tk.replies ?? []).map((r: any) => {
              const mine = r.author_id === user?.id;
              return (
                <li key={r.id} className={`flex gap-3 ${mine ? "flex-row-reverse" : ""}`}>
                  <Avatar name={r.author_name} size={36} />
                  <div className={`max-w-[85%] rounded-2xl border p-4 ${r.is_internal ? "border-amber-200 bg-amber-50" : mine ? "border-azur-200 bg-azur-50" : "border-trait bg-white"}`}>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-encre-500"><span className="font-semibold text-encre-900">{r.author_name}</span><span>{r.author_role}</span><span>{f.ago(r.created_at)}</span>{r.is_internal && <Pill tone="ambre">{t("Note interne", "Internal note")}</Pill>}</p>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-encre-900">{r.message}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {tk.status === "closed" ? <p className="rounded-xl bg-brume p-4 text-center text-sm text-encre-500">{t("Ce ticket est fermé.", "This ticket is closed.")}</p> : (
            <form onSubmit={send} className="rounded-2xl border border-trait bg-white p-4 shadow-n1">
              <label className="sr-only" htmlFor="reply">{t("Votre réponse", "Your reply")}</label>
              <textarea id="reply" className={`${inputCls} mt-0`} rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t("Écrire une réponse…", "Write a reply…")} />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {staff ? <label className="flex items-center gap-2 text-sm text-encre-700"><input type="checkbox" className="accent-azur-600" checked={internal} onChange={(e) => setInternal(e.target.checked)} />{t("Note interne (invisible du client)", "Internal note (hidden from client)")}</label> : <span />}
                <Button type="submit" icon="ri-send-plane-2-line" disabled={busy || !msg.trim()}>{t("Envoyer", "Send")}</Button>
              </div>
            </form>
          )}
        </div>
        <aside className="space-y-4">
          <Card title={t("Détails", "Details")}>
            <Dl items={[[t("Statut", "Status"), <StatusPill value={tk.status} />], [t("Priorité", "Priority"), <StatusPill value={tk.priority} />], [t("Projet", "Project"), tk.project_name], [t("Créé", "Created"), f.date(tk.created_at)], [t("Résolu", "Resolved"), f.date(tk.resolved_at)]]} />
          </Card>
          <Card title={t("Actions", "Actions")}>
            <div className="space-y-3">
              {staff && <>
                <label className="block text-sm font-semibold text-encre-900">{t("Statut", "Status")}<select className={inputCls} value={tk.status} onChange={(e) => patch({ status: e.target.value }, t("Statut mis à jour", "Status updated"))}>{["open", "in_progress", "resolved", "closed"].map((s) => <option key={s} value={s}>{STATUS[s][lang]}</option>)}</select></label>
                <label className="block text-sm font-semibold text-encre-900">{t("Priorité", "Priority")}<select className={inputCls} value={tk.priority} onChange={(e) => patch({ priority: e.target.value }, t("Priorité mise à jour", "Priority updated"))}>{["low", "medium", "high", "urgent"].map((s) => <option key={s} value={s}>{STATUS[s][lang]}</option>)}</select></label>
                <label className="block text-sm font-semibold text-encre-900">{t("Assigné à", "Assigned to")}<select className={inputCls} value={tk.assigned_to ?? ""} onChange={(e) => patch({ assigned_to: e.target.value }, t("Assignation mise à jour", "Assignment updated"))}><option value="">—</option>{team.data?.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}</select></label>
              </>}
              {!staff && tk.status !== "closed" && <Button variant="secondary" className="w-full" icon="ri-check-line" onClick={async () => { if (await confirm(t("Fermer ce ticket ?", "Close this ticket?"), false)) patch({ status: "closed" }, t("Ticket fermé", "Ticket closed")); }}>{t("Fermer le ticket", "Close ticket")}</Button>}
              {staff && <Button variant="danger" className="w-full" icon="ri-delete-bin-line" onClick={async () => { if (await confirm(t("Supprimer définitivement ce ticket ?", "Delete this ticket permanently?"))) { if (await run(() => api.delete(`/tickets/${id}`), t("Ticket supprimé", "Ticket deleted"))) nav(backTo); } }}>{t("Supprimer", "Delete")}</Button>}
            </div>
          </Card>
        </aside>
        {node}
      </div>
    )}</Async>
  );
}

/* ───────── Journal d'un projet ───────── */
export function ProjectTimeline({ updates }: { updates: any[] }) {
  const { t, lang } = useT();
  const f = useFmt();
  if (!updates?.length) return <Empty icon="ri-time-line" title={t("Aucune mise à jour", "No updates yet")} text={t("Les avancées du projet apparaîtront ici.", "Project progress will appear here.")} />;
  return (
    <ol className="relative space-y-5 border-l-2 border-azur-100 pl-6">
      {updates.map((u) => (
        <li key={u.id} className="relative"><span className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-azur-600 ring-4 ring-white" />
          <p className="text-xs text-encre-500"><span className="font-semibold text-encre-900">{u.author_name}</span> · {u.author_role} · {f.dateTime(u.created_at)}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-encre-900">{u.message}</p></li>
      ))}
    </ol>
  );
}

export const STAGES = ["kickoff", "design", "development", "testing", "launch"];
export function StageTracker({ stage }: { stage: string }) {
  const { lang } = useT();
  const i = STAGES.indexOf(stage);
  return (
    <ol className="flex items-center gap-1 overflow-x-auto" aria-label={lang === "fr" ? "Étapes" : "Stages"}>
      {STAGES.map((s, k) => (
        <li key={s} className="flex flex-1 items-center gap-1" aria-current={k === i ? "step" : undefined}>
          <span className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold ${k < i ? "bg-azur-600 text-white" : k === i ? "bg-azur-600 text-white ring-4 ring-azur-100" : "bg-azur-50 text-azur-800"}`}>{k < i ? <i className="ri-check-line" aria-hidden /> : k + 1}</span>
          <span className={`hidden whitespace-nowrap text-xs font-semibold md:inline ${k === i ? "text-encre-900" : "text-encre-500"}`}>{STATUS[s][lang]}</span>
          {k < STAGES.length - 1 && <span className={`h-0.5 min-w-3 flex-1 ${k < i ? "bg-azur-600" : "bg-trait"}`} />}
        </li>
      ))}
    </ol>
  );
}

/* ───────── Fichiers de projet ───────── */
const KINDS = ["livrable", "document", "maquette", "contrat", "autre"];
const kindIcon: Record<string, string> = { livrable: "ri-package-line", document: "ri-file-text-line", maquette: "ri-pencil-ruler-2-line", contrat: "ri-file-shield-2-line", autre: "ri-attachment-2" };
export function FilesPanel({ projectId, staff, rows, reload }: { projectId?: string; staff?: boolean; rows: any[]; reload: () => void }) {
  const { t, lang } = useT();
  const f = useFmt();
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [add, setAdd] = useState(false);
  const open = async (r: any) => {
    const res = await run(async () => { const x = await api.get(`/files/${r.id}/download`, { responseType: "blob" }); return { data: x.data as Blob }; });
    if (!res) return;
    const url = URL.createObjectURL(res as unknown as Blob);
    const a = document.createElement("a"); a.href = url; a.download = r.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  return (
    <div>
      {staff && projectId && <div className="mb-4 flex justify-end"><Button icon="ri-add-line" onClick={() => setAdd(true)}>{t("Ajouter un fichier", "Add a file")}</Button></div>}
      {rows.length === 0 ? <Empty icon="ri-folder-open-line" title={t("Aucun document", "No documents")} text={t("Les livrables et documents partagés apparaîtront ici.", "Shared deliverables and documents will appear here.")} /> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-xl border border-trait bg-white p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-azur-50 text-azur-700"><i className={`${kindIcon[r.kind] ?? kindIcon.autre} text-xl`} aria-hidden /></span>
              <div className="min-w-0 flex-1">{r.is_upload ? <button onClick={() => open(r)} className="block max-w-full truncate text-left font-semibold text-encre-900 hover:text-azur-700">{r.name}</button> : <a href={r.url} target="_blank" rel="noopener noreferrer" className="block truncate font-semibold text-encre-900 hover:text-azur-700">{r.name}</a>}<p className="truncate text-xs text-encre-500">{r.project_title ? `${r.project_title} · ` : ""}{r.kind} · {f.date(r.created_at)}{staff && !r.visible_to_client ? ` · ${t("interne", "internal")}` : ""}</p></div>
              {r.is_upload ? <button onClick={() => open(r)} className="text-azur-700" aria-label={t("Télécharger", "Download")}><i className="ri-download-2-line text-lg" aria-hidden /></button> : <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-azur-700" aria-label={t("Ouvrir", "Open")}><i className="ri-external-link-line text-lg" aria-hidden /></a>}
              {staff && <button aria-label={t("Supprimer", "Delete")} className="text-encre-300 hover:text-red-600" onClick={async () => { if (await confirm(t("Supprimer ce fichier ?", "Delete this file?"))) { if (await run(() => api.delete(`/files/${r.id}`), t("Fichier supprimé", "File deleted"))) reload(); } }}><i className="ri-delete-bin-line text-lg" aria-hidden /></button>}
            </li>
          ))}
        </ul>
      )}
      <UploadModal open={add} onClose={() => setAdd(false)} projectId={projectId} onDone={reload} />
      {node}
    </div>
  );
}


function UploadModal({ open, onClose, projectId, onDone }: { open: boolean; onClose: () => void; projectId?: string; onDone: () => void }) {
  const { t, lang } = useT();
  const { run, busy } = useAction();
  const [mode, setMode] = useState<"file" | "link">("file");
  const [file, setFile] = useState<File | null>(null);
  const [v, setV] = useState({ name: "", url: "", kind: "livrable", visible: true });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r = await run(() => {
      if (mode === "link") return api.post("/files", { name: v.name, url: v.url, kind: v.kind, visible_to_client: v.visible, project_id: projectId });
      const fd = new FormData();
      fd.append("project_id", projectId ?? ""); fd.append("kind", v.kind); fd.append("visible_to_client", String(v.visible)); if (v.name) fd.append("name", v.name);
      fd.append("file", file as File);
      return api.post("/files/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
    }, t("Fichier ajouté", "File added"));
    if (r) { setFile(null); setV({ name: "", url: "", kind: "livrable", visible: true }); onDone(); onClose(); }
  };
  return (
    <Modal open={open} onClose={onClose} title={t("Ajouter un fichier", "Add a file")} footer={<><Button variant="secondary" onClick={onClose}>{t("Annuler", "Cancel")}</Button><Button type="submit" form="upload-form" disabled={busy || (mode === "file" ? !file : !v.url || !v.name)}>{busy ? "…" : t("Ajouter", "Add")}</Button></>}>
      <form id="upload-form" onSubmit={submit} className="space-y-4">
        <Segmented value={mode} onChange={setMode} options={[{ value: "file", label: t("Téléverser", "Upload") }, { value: "link", label: t("Lien externe", "External link") }]} />
        {mode === "file" ? (
          <label className="block text-sm font-semibold text-encre-900">{t("Fichier", "File")} <span className="font-normal text-encre-500">(PDF, images, Office, ZIP… ≤ 10 Mo)</span>
            <input type="file" required className={inputCls} onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
        ) : (
          <label className="block text-sm font-semibold text-encre-900">{t("Lien (Drive, Dropbox, dépôt…)", "Link (Drive, Dropbox, repo…)")}<input type="url" required className={inputCls} value={v.url} onChange={(e) => setV({ ...v, url: e.target.value })} /></label>
        )}
        <label className="block text-sm font-semibold text-encre-900">{t("Nom affiché", "Display name")}<input className={inputCls} required={mode === "link"} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder={mode === "file" ? t("Par défaut : nom du fichier", "Defaults to the file name") : ""} /></label>
        <label className="block text-sm font-semibold text-encre-900">Type<select className={inputCls} value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })}>{["livrable", "document", "maquette", "contrat", "autre"].map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
        <label className="flex items-center gap-2.5 text-sm font-semibold text-encre-900"><input type="checkbox" className="h-4 w-4 accent-azur-600" checked={v.visible} onChange={(e) => setV({ ...v, visible: e.target.checked })} />{t("Visible par le client", "Visible to the client")}</label>
      </form>
    </Modal>
  );
}

/* ───────── Profil et sécurité ───────── */
export function ProfilePanel() {
  const { t, lang } = useT();
  const f = useFmt();
  const { updateUser } = useAuth();
  const { push } = useToast();
  const st = useFetch<any>("/users/profile");
  const sessions = useFetch<any[]>("/account/sessions");
  const { run, busy } = useAction();
  const { confirm, node } = useConfirm();
  const [form, setForm] = useState<any>(null);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  useEffect(() => { if (st.data) setForm({ full_name: st.data.full_name ?? "", phone: st.data.phone ?? "", job_title: st.data.job_title ?? "", company: st.data.company ?? "", avatar_url: st.data.avatar_url ?? "" }); }, [st.data]);
  if (st.loading && !form) return <Spinner />;
  if (!form) return null;
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const r = await run(() => api.patch("/users/profile", form), t("Profil enregistré", "Profile saved"));
    if (r) updateUser({ name: form.full_name, avatarUrl: form.avatar_url, company: form.company });
  };
  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return push("error", t("Les mots de passe ne correspondent pas", "Passwords do not match"));
    if (await run(() => api.patch("/users/profile", { currentPassword: pw.currentPassword, newPassword: pw.newPassword }), t("Mot de passe modifié", "Password changed"))) setPw({ currentPassword: "", newPassword: "", confirm: "" });
  };
  const L = (label: string, key: string, type = "text") => <label className="block text-sm font-semibold text-encre-900">{label}<input type={type} className={inputCls} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title={t("Informations personnelles", "Personal information")}>
        <div className="mb-5 flex items-center gap-4"><Avatar name={form.full_name} src={form.avatar_url} size={64} /><div><p className="font-manrope text-lg font-extrabold text-encre-900">{form.full_name}</p><p className="text-sm text-encre-500">{st.data.email}</p></div></div>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {L(t("Nom complet", "Full name"), "full_name")}{L(t("Téléphone", "Phone"), "phone", "tel")}{L(t("Fonction", "Job title"), "job_title")}{L(t("Organisation", "Company"), "company")}
          <div className="sm:col-span-2">{L(t("Photo (lien d'image)", "Photo (image link)"), "avatar_url", "url")}</div>
          <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{t("Enregistrer", "Save")}</Button></div>
        </form>
      </Card>
      <div className="space-y-6">
        <Card title={t("Mot de passe", "Password")}>
          <form onSubmit={changePw} className="space-y-4">
            <label className="block text-sm font-semibold text-encre-900">{t("Mot de passe actuel", "Current password")}<input required type="password" autoComplete="current-password" className={inputCls} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
            <label className="block text-sm font-semibold text-encre-900">{t("Nouveau mot de passe (6 caractères minimum)", "New password (6 characters minimum)")}<input required minLength={6} type="password" autoComplete="new-password" className={inputCls} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
            <label className="block text-sm font-semibold text-encre-900">{t("Confirmer", "Confirm")}<input required type="password" autoComplete="new-password" className={inputCls} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></label>
            <Button type="submit" disabled={busy}>{t("Changer le mot de passe", "Change password")}</Button>
          </form>
        </Card>
        <Card title={t("Sessions actives", "Active sessions")} actions={(sessions.data?.length ?? 0) > 1 ? <Button size="sm" variant="secondary" onClick={async () => { if (await confirm(t("Déconnecter tous les appareils ?", "Sign out all devices?"))) { if (await run(() => api.post("/account/sessions/revoke-all", {}), t("Sessions révoquées", "Sessions revoked"))) sessions.reload(); } }}>{t("Tout révoquer", "Revoke all")}</Button> : undefined}>
          {sessions.loading ? <Spinner /> : sessions.data?.length ? (
            <ul className="divide-y divide-trait">{sessions.data.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3"><i className="ri-computer-line text-xl text-azur-600" aria-hidden /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-encre-900">{(s.user_agent ?? "").slice(0, 60) || t("Appareil inconnu", "Unknown device")}</p><p className="text-xs text-encre-500">{s.ip_address ?? "—"} · {f.dateTime(s.created_at)}</p></div>
                <Button size="sm" variant="ghost" onClick={async () => { if (await run(() => api.delete(`/account/sessions/${s.id}`), t("Session révoquée", "Session revoked"))) sessions.reload(); }}>{t("Révoquer", "Revoke")}</Button></li>
            ))}</ul>
          ) : <p className="text-sm text-encre-500">{t("Aucune session active.", "No active sessions.")}</p>}
        </Card>
      </div>
      {node}
    </div>
  );
}

/* ───────── Notifications ───────── */
export function NotificationsPanel() {
  const { t, lang } = useT();
  const f = useFmt();
  const st = useFetch<any[]>("/notifications");
  const { run } = useAction();
  const [only, setOnly] = useState(false);
  const rows = (st.data ?? []).filter((n) => !only || !n.read);
  const icon: Record<string, string> = { task: "ri-task-line", message: "ri-chat-3-line", leave: "ri-sun-line", expense: "ri-bank-card-line", invoice: "ri-bill-line", file: "ri-file-text-line", ticket: "ri-customer-service-2-line", project: "ri-folder-chart-line" };
  return (
    <Card pad={false} title={t("Toutes les notifications", "All notifications")} actions={<div className="flex gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-azur-600" checked={only} onChange={(e) => setOnly(e.target.checked)} />{t("Non lues", "Unread")}</label><Button size="sm" variant="secondary" onClick={async () => { await run(() => api.patch("/notifications/read-all")); st.reload(); }}>{t("Tout marquer lu", "Mark all read")}</Button></div>}>
      <Async state={st}>{() => rows.length === 0 ? <Empty icon="ri-notification-off-line" title={t("Aucune notification", "No notifications")} /> : (
        <ul className="divide-y divide-trait">{rows.map((n) => (
          <li key={n.id} className={`flex items-start gap-4 px-5 py-4 ${n.read ? "" : "bg-azur-50/40"}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azur-50 text-azur-700"><i className={`${icon[n.type] ?? "ri-notification-3-line"} text-xl`} aria-hidden /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold text-encre-900">{n.title}</p><p className="text-sm text-encre-700">{n.message}</p><p className="mt-1 text-xs text-encre-500">{f.dateTime(n.created_at)}</p></div>
            {!n.read && <Button size="sm" variant="ghost" onClick={async () => { await run(() => api.patch(`/notifications/${n.id}/read`)); st.reload(); }}>{t("Marquer lu", "Mark read")}</Button>}
          </li>))}</ul>
      )}</Async>
    </Card>
  );
}

export { Link, Progress, errMsg };
