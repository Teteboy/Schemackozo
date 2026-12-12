import { useState } from "react";
import { Card, DataTable, Empty, exportCsv, Button, PageHeader, Pill, SearchBox, SelectBox, useFetch, useFmt, useT, Async } from "../../kit";

export function AuditView() {
  const { t } = useT();
  const f = useFmt();
  const [q, setQ] = useState("");
  const [entity, setEntity] = useState("");
  const st = useFetch<any[]>(`/os/audit?${new URLSearchParams({ ...(q ? { search: q } : {}), ...(entity ? { entity_type: entity } : {}) })}`);
  const entities = ["project", "ticket", "invoice", "client", "user", "portfolio", "settings", "task", "expense"];
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={q} onChange={setQ} placeholder={t("Action ou utilisateur…", "Action or user…")} />
        <SelectBox label={t("Type", "Type")} value={entity} onChange={setEntity} options={[{ value: "", label: t("Tous les objets", "All objects") }, ...entities.map((e) => ({ value: e, label: e }))]} />
        <Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("journal-audit", (st.data ?? []).map((r) => ({ date: r.created_at, utilisateur: r.user_name, action: r.action, objet: r.entity_type, id: r.entity_id, ip: r.ip })))}>CSV</Button>
      </div>
      <Card pad={false}>
        <Async state={st}>{(rows) => (
          <DataTable rows={rows} pageSize={20} empty={<Empty icon="ri-file-list-3-line" title={t("Aucune activité enregistrée", "No activity recorded")} />}
            columns={[
              { key: "d", header: "Date", sort: (r) => r.created_at, render: (r) => <span className="whitespace-nowrap">{f.dateTime(r.created_at)}</span> },
              { key: "u", header: t("Utilisateur", "User"), render: (r) => <span className="font-semibold text-encre-900">{r.user_name ?? "—"}</span> },
              { key: "a", header: "Action", render: (r) => <code className="rounded bg-brume px-1.5 py-0.5 text-xs">{r.action}</code> },
              { key: "o", header: t("Objet", "Object"), render: (r) => r.entity_type ? <Pill tone="azur">{r.entity_type}</Pill> : "—" },
              { key: "ip", header: "IP", render: (r) => <span className="text-xs text-encre-500">{r.ip ?? "—"}</span> },
            ]} />
        )}</Async>
      </Card>
    </>
  );
}
export default function AdminAudit() {
  const { t } = useT();
  return (<><PageHeader title={t("Journal d'audit", "Audit log")} sub={t("Toutes les modifications effectuées dans le système.", "Every change made in the system.")} /><AuditView /></>);
}
