import { useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Empty, exportCsv, IconButton, PageHeader, Pill, SearchBox, Stat, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";
import { useAuth } from "@/context/AuthContext";

export default function AdminNewsletter() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const st = useFetch<any[]>("/newsletter/subscribers");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [q, setQ] = useState("");
  const active = (r: any) => !r.unsubscribed_at;
  return (
    <>
      <PageHeader title="Newsletter" sub={t("Abonnés collectés depuis le pied de page du site.", "Subscribers collected from the site footer.")}
        actions={<Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("abonnes", (st.data ?? []).filter(active).map((r) => ({ email: r.email, langue: r.lang, date: r.subscribed_at })))}>CSV</Button>} />
      <Async state={st}>{(all) => {
        const rows = all.filter((r) => !q || r.email.toLowerCase().includes(q.toLowerCase()));
        const month = all.filter((r) => active(r) && Date.now() - new Date(r.subscribed_at).getTime() < 30 * 86400000).length;
        return (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label={t("Abonnés actifs", "Active subscribers")} value={all.filter(active).length} icon="ri-mail-star-line" />
              <Stat label={t("Nouveaux (30 j)", "New (30 d)")} value={month} icon="ri-user-add-line" tone="vert" />
              <Stat label={t("Désinscrits", "Unsubscribed")} value={all.filter((r) => !active(r)).length} icon="ri-user-unfollow-line" tone="gris" />
            </div>
            <Card pad={false} title={<SearchBox value={q} onChange={setQ} />}>
              <DataTable rows={rows} empty={<Empty icon="ri-mail-line" title={t("Aucun abonné", "No subscribers")} />}
                columns={[
                  { key: "e", header: "Email", sort: (r) => r.email, render: (r) => <span className="font-semibold text-encre-900">{r.email}</span> },
                  { key: "l", header: t("Langue", "Language"), render: (r) => String(r.lang ?? "").toUpperCase() },
                  { key: "d", header: t("Inscrit le", "Subscribed"), sort: (r) => r.subscribed_at, render: (r) => f.date(r.subscribed_at) },
                  { key: "s", header: t("Statut", "Status"), render: (r) => <Pill tone={active(r) ? "vert" : "gris"}>{active(r) ? t("Actif", "Active") : t("Désinscrit", "Unsubscribed")}</Pill> },
                  { key: "a", header: "", align: "right", render: (r) => user?.role === "admin" ? <IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cet abonné ?", "Delete this subscriber?"))) { if (await run(() => api.delete(`/newsletter/subscribers/${r.id}`), t("Abonné supprimé", "Subscriber deleted"))) st.reload(); } }} /> : null },
                ]} />
            </Card>
          </div>
        );
      }}</Async>
      {node}
    </>
  );
}
