import { useState } from "react";
import { Link } from "react-router-dom";
import { Async, Card, DataTable, Empty, PageHeader, Pill, SearchBox, StatusPill, Tabs, useFetch, useFmt, useT } from "../../kit";
import { LeadsBoard } from "../admin/Leads";

export default function OsCrm() {
  const { t } = useT();
  const f = useFmt();
  const [tab, setTab] = useState<"leads" | "clients">("leads");
  const [q, setQ] = useState("");
  const clients = useFetch<any[]>(tab === "clients" ? "/clients" : null);
  return (
    <>
      <PageHeader title="CRM" sub={t("Prospects, clients et notes de suivi.", "Leads, clients and follow-up notes.")} />
      <div className="mb-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: "leads", label: t("Prospects", "Leads") }, { value: "clients", label: "Clients" }]} /></div>
      {tab === "leads" ? <LeadsBoard basePath="/os" /> : (
        <>
          <div className="mb-4"><SearchBox value={q} onChange={setQ} /></div>
          <Card pad={false}><Async state={clients}>{(rows) => <DataTable rows={rows.filter((c) => !q || `${c.company_name} ${c.email} ${c.full_name}`.toLowerCase().includes(q.toLowerCase()))} empty={<Empty icon="ri-building-line" title={t("Aucun client", "No clients")} />} columns={[
            { key: "c", header: "Client", sort: (r) => r.company_name, render: (r) => <Link to={`/admin/clients/${r.id}`} className="font-semibold text-azur-700 hover:underline">{r.company_name}</Link> },
            { key: "p", header: t("Contact", "Contact"), render: (r) => <div><div>{r.full_name}</div><div className="text-xs text-encre-500">{r.email}</div></div> },
            { key: "pl", header: t("Formule", "Plan"), render: (r) => r.plan ? <Pill tone="violet">{r.plan}</Pill> : "—" },
            { key: "m", header: "MRR", sort: (r) => r.mrr ?? 0, align: "right" as const, render: (r) => f.money(r.mrr) },
            { key: "s", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
          ]} />}</Async></Card>
        </>
      )}
    </>
  );
}
