import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Button, Card, DataTable, Empty, FormModal, IconButton, isoDay, PageHeader, Segmented, Stat, StatusPill, STATUS, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";
import { useSite } from "@/site/lang";

const days = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1;

export default function OsLeave() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const { user } = useAuth() as any;
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/os/leaves");
  const settings = useFetch<any>("/os/settings");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"mine" | "pending" | "all">("mine");
  useEffect(() => { if (params.get("new")) { setOpen(true); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const admin = user?.role === "admin";
  const allowance = settings.data?.workspace?.annual_leave_days ?? 24;
  const review = async (id: string, status: string) => { if (await run(() => api.patch(`/os/leaves/${id}`, { status }), status === "approved" ? t("Congé approuvé", "Leave approved") : t("Congé refusé", "Leave rejected"))) st.reload(); };
  return (
    <>
      <PageHeader title={t("Congés", "Leave")} sub={t("Demandes, validations et calendrier d'absence.", "Requests, approvals and absence calendar.")} actions={<Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Demander un congé", "Request leave")}</Button>} />
      <Async state={st}>{(all) => {
        const mine = all.filter((l) => l.user_id === user?.id);
        const usedAnnual = mine.filter((l) => l.type === "annual" && l.status === "approved" && new Date(l.start_date).getFullYear() === new Date().getFullYear()).reduce((a, l) => a + days(l.start_date, l.end_date), 0);
        const rows = view === "mine" ? mine : view === "pending" ? all.filter((l) => l.status === "pending") : all;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3"><Stat label={t("Solde annuel", "Annual balance")} value={`${Math.max(0, allowance - usedAnnual)} ${t("j", "d")}`} hint={`${usedAnnual} / ${allowance} ${t("jours pris", "days taken")}`} icon="ri-sun-line" tone="ambre" /><Stat label={t("Mes demandes en attente", "My pending requests")} value={mine.filter((l) => l.status === "pending").length} icon="ri-hourglass-line" />{admin && <Stat label={t("À valider", "To review")} value={all.filter((l) => l.status === "pending").length} icon="ri-task-line" tone="violet" />}</div>
            <Segmented value={view} onChange={setView} options={[{ value: "mine", label: t("Mes congés", "My leave") }, ...(admin ? [{ value: "pending" as const, label: t("À valider", "To review") }] : []), { value: "all", label: t("Toute l'équipe", "Whole team") }]} />
            <Card pad={false}><DataTable rows={rows} empty={<Empty icon="ri-sun-line" title={t("Aucun congé", "No leave")} />} columns={[
              ...(view !== "mine" ? [{ key: "u", header: t("Membre", "Member"), render: (r: any) => <span className="font-semibold text-encre-900">{r.user_name}</span> }] : []),
              { key: "t", header: "Type", render: (r) => STATUS[r.type]?.[lang] ?? r.type },
              { key: "p", header: t("Période", "Period"), sort: (r) => r.start_date, render: (r) => `${f.date(r.start_date)} → ${f.date(r.end_date)}` },
              { key: "n", header: t("Jours", "Days"), render: (r) => days(r.start_date, r.end_date) },
              { key: "r", header: t("Motif", "Reason"), render: (r) => <span className="text-encre-500">{r.reason ?? "—"}</span> },
              { key: "s", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
              { key: "a", header: "", align: "right" as const, render: (r) => (
                <div className="flex justify-end gap-1">
                  {admin && r.status === "pending" && <><IconButton icon="ri-check-line" label={t("Approuver", "Approve")} onClick={() => review(r.id, "approved")} /><IconButton icon="ri-close-line" tone="danger" label={t("Refuser", "Reject")} onClick={() => review(r.id, "rejected")} /></>}
                  {r.user_id === user?.id && r.status === "pending" && <IconButton icon="ri-delete-bin-line" tone="danger" label={t("Annuler la demande", "Cancel request")} onClick={async () => { if (await confirm(t("Annuler cette demande ?", "Cancel this request?"))) { if (await run(() => api.delete(`/os/leaves/${r.id}`), t("Demande annulée", "Request cancelled"))) st.reload(); } }} />}
                </div>) },
            ]} /></Card>
          </div>);
      }}</Async>
      <FormModal open={open} onClose={() => setOpen(false)} title={t("Demande de congé", "Leave request")} initial={{ type: "annual", start_date: isoDay(), end_date: isoDay() }}
        fields={[{ name: "type", label: "Type", type: "select", required: true, options: ["annual", "sick", "unpaid", "other"].map((v) => ({ value: v, label: STATUS[v]?.[lang] ?? v })) }, { name: "start_date", label: t("Du", "From"), type: "date", required: true }, { name: "end_date", label: t("Au", "To"), type: "date", required: true }, { name: "reason", label: t("Motif", "Reason"), type: "textarea", rows: 3 }]}
        onSubmit={async (v) => { const r = await run(() => api.post("/os/leaves", { ...v, reason: v.reason || undefined }), t("Demande envoyée", "Request sent")); if (r) st.reload(); return !!r; }} />
      {node}
    </>
  );
}
