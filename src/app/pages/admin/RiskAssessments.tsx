import { useState } from "react";
import { Link } from "react-router-dom";
import { Async, Button, Card, DataTable, Drawer, Dl, Empty, exportCsv, PageHeader, Pill, SearchBox, Stat, useFetch, useFmt, useT } from "../../kit";
import { HBars } from "../../charts";

const tone = (s: number) => (s >= 70 ? "vert" : s >= 40 ? "ambre" : "rouge");

export default function AdminRiskAssessments() {
  const { t, lang } = useT();
  const f = useFmt();
  const st = useFetch<any[]>("/risks/assessments");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const detail = useFetch<any>(open ? `/risks/assessments/${open}` : null);
  const rows = (st.data ?? []).filter((r) => !q || `${r.sector} ${r.organization} ${r.contact_name} ${r.contact_email} ${r.country}`.toLowerCase().includes(q.toLowerCase()));
  const bi = (x: any) => (x && typeof x === "object" ? x[lang] ?? x.fr : x);
  return (
    <>
      <PageHeader title={t("Évaluations des risques", "Risk assessments")} sub={t("Auto-évaluations réalisées sur la cartographie publique des risques.", "Self-assessments completed on the public risk map.")}
        actions={<Button variant="secondary" icon="ri-download-2-line" onClick={() => exportCsv("evaluations-risques", rows.map((r) => ({ date: r.created_at, secteur: r.sector, taille: r.org_size, pays: r.country, score: r.global_score, organisation: r.organization, contact: r.contact_name, email: r.contact_email })))}>CSV</Button>} />
      <Async state={st}>{(all) => {
        const avg = all.length ? Math.round(all.reduce((a, r) => a + r.global_score, 0) / all.length) : 0;
        const sectors = Object.entries(all.reduce((a: Record<string, number>, r) => ({ ...a, [r.sector]: (a[r.sector] ?? 0) + 1 }), {})).map(([label, value]) => ({ label, value: value as number })).sort((a, b) => b.value - a.value).slice(0, 6);
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label={t("Évaluations", "Assessments")} value={all.length} icon="ri-shield-check-line" />
              <Stat label={t("Score moyen", "Average score")} value={`${avg}/100`} icon="ri-bar-chart-line" tone={tone(avg)} />
              <Stat label={t("Contacts à rappeler", "Contacts to follow up")} value={all.filter((r) => r.consent && r.contact_email).length} icon="ri-user-follow-line" tone="vert" />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title={t("Secteurs", "Sectors")}>{sectors.length ? <HBars data={sectors} /> : <Empty title={t("Aucune donnée", "No data")} />}</Card>
              <Card pad={false} className="lg:col-span-2" title={<SearchBox value={q} onChange={setQ} />}>
                <DataTable rows={rows} onRowClick={(r) => setOpen(r.id)} empty={<Empty icon="ri-shield-line" title={t("Aucune évaluation", "No assessments")} />}
                  columns={[
                    { key: "d", header: "Date", sort: (r) => r.created_at, render: (r) => f.date(r.created_at) },
                    { key: "o", header: t("Organisation", "Organisation"), render: (r) => <div><div className="font-semibold text-encre-900">{r.organization || t("Anonyme", "Anonymous")}</div><div className="text-xs text-encre-500">{r.contact_email ?? ""}</div></div> },
                    { key: "s", header: t("Secteur", "Sector"), sort: (r) => r.sector, render: (r) => r.sector },
                    { key: "sc", header: "Score", sort: (r) => r.global_score, render: (r) => <Pill tone={tone(r.global_score)}>{r.global_score}/100</Pill> },
                  ]} />
              </Card>
            </div>
          </div>
        );
      }}</Async>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={t("Rapport d'évaluation", "Assessment report")} width="max-w-2xl">
        <Async state={detail}>{(d) => (
          <div className="space-y-5">
            <Dl items={[[t("Secteur", "Sector"), d.sector], [t("Réalisée le", "Done on"), f.dateTime(d.created_at)], [t("Score global", "Global score"), <Pill tone={tone(d.result?.globalScore ?? 0)}>{d.result?.globalScore}/100 · {bi(d.result?.maturity)}</Pill>]]} />
            <div><h3 className="mb-2 font-manrope text-sm font-extrabold text-encre-900">{t("Scores par domaine", "Domain scores")}</h3><HBars data={(d.result?.domains ?? []).map((x: any) => ({ label: bi(x.label), value: x.score }))} format={(n) => `${n}`} /></div>
            <div><h3 className="mb-2 font-manrope text-sm font-extrabold text-encre-900">{t("Risques identifiés", "Identified risks")}</h3>
              <ul className="space-y-2">{(d.result?.risks ?? []).slice(0, 12).map((r: any, i: number) => <li key={i} className="rounded-lg border border-trait p-3 text-sm"><div className="font-semibold text-encre-900">{bi(r.title ?? r.label ?? r.name)}</div>{r.level && <div className="text-xs text-encre-500">{String(r.level)}</div>}</li>)}</ul></div>
            <Link to={`/cartographie-des-risques?rapport=${d.id}`} target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-azur-600 hover:underline">{t("Ouvrir le rapport public", "Open public report")} <i className="ri-external-link-line" aria-hidden /></Link>
          </div>
        )}</Async>
      </Drawer>
    </>
  );
}
