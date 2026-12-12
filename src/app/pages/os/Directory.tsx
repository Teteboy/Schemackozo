import { useState } from "react";
import { Link } from "react-router-dom";
import { Async, Avatar, Card, Empty, PageHeader, Pill, SearchBox, useFetch, useT } from "../../kit";

export default function OsDirectory() {
  const { t } = useT();
  const st = useFetch<any[]>("/users/team");
  const today = useFetch<any[]>("/os/attendance/today");
  const [q, setQ] = useState("");
  const tone: Record<string, any> = { present: "vert", done: "azur", leave: "ambre", absent: "gris" };
  const label: Record<string, string> = { present: t("Présent", "In"), done: t("Parti", "Left"), leave: t("En congé", "On leave"), absent: t("Absent", "Absent") };
  return (
    <>
      <PageHeader title={t("Annuaire", "Directory")} sub={t("Toute l'équipe SCHEMACKOZO.", "The whole SCHEMACKOZO team.")} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} /></div>
      <Async state={st}>{(rows) => {
        const list = rows.filter((u) => !q || `${u.full_name} ${u.job_title} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
        return list.length === 0 ? <Card><Empty icon="ri-team-line" title={t("Aucun résultat", "No results")} /></Card> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((u) => { const s = today.data?.find((x) => x.id === u.id)?.status; return (
            <Card key={u.id}><div className="flex items-start gap-4"><Avatar name={u.full_name} src={u.avatar_url} size={56} />
              <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate font-manrope font-extrabold text-encre-900">{u.full_name}</h2>{s && <Pill tone={tone[s]} dot>{label[s]}</Pill>}</div>
                <p className="text-sm text-encre-500">{u.job_title || (u.role === "admin" ? "Administrateur" : "Équipe")}</p>
                <a href={`mailto:${u.email}`} className="mt-2 block truncate text-sm font-semibold text-azur-600 hover:underline">{u.email}</a>
                <Link to="/os/messages" className="mt-1 inline-block text-xs font-semibold text-encre-500 hover:text-azur-600">{t("Envoyer un message", "Send a message")} →</Link></div></div></Card>); })}</div>);
      }}</Async>
    </>
  );
}
