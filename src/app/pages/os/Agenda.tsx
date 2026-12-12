import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Button, Card, Empty, FormModal, IconButton, PageHeader, Pill, useAction, useConfirm, useFetch, useFmt, useT, STATUS } from "../../kit";
import { isoDay } from "../../kit";
import { useSite } from "@/site/lang";

const TYPE_TONE: Record<string, any> = { meeting: "azur", deadline: "rouge", release: "vert", leave: "ambre", other: "gris" };
const local = (d?: string) => (d ? isoDay(new Date(d)) + "T" + new Date(d).toTimeString().slice(0, 5) : "");

export default function OsAgenda() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const [params, setParams] = useSearchParams();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const st = useFetch<any[]>("/os/events");
  const leaves = useFetch<any[]>("/os/leaves?status=approved");
  const team = useFetch<any[]>("/users/team");
  const projects = useFetch<any[]>("/projects");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [edit, setEdit] = useState<{ open: boolean; ev?: any; day?: string }>({ open: false });
  const [selDay, setSelDay] = useState(isoDay());
  useEffect(() => { if (params.get("new")) { setEdit({ open: true }); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);

  const days = useMemo(() => {
    const first = new Date(cursor);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first); start.setDate(1 - offset);
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [cursor]);
  const byDay = useMemo(() => {
    const m: Record<string, any[]> = {};
    for (const e of st.data ?? []) (m[isoDay(new Date(e.starts_at))] ??= []).push(e);
    for (const l of leaves.data ?? []) { const s = new Date(l.start_date); const e = new Date(l.end_date); for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) (m[isoDay(d)] ??= []).push({ id: `l-${l.id}-${isoDay(d)}`, title: `${l.user_name} — ${t("congé", "leave")}`, type: "leave", starts_at: d.toISOString(), readonly: true }); }
    return m;
  }, [st.data, leaves.data, t]);
  const monthLabel = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { month: "long", year: "numeric" }).format(cursor);
  const wd = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "short" }).format(new Date(2024, 0, 1 + i)));
  const dayEvents = (byDay[selDay] ?? []).slice().sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const today = isoDay();
  return (
    <>
      <PageHeader title={t("Agenda", "Calendar")} sub={t("Réunions, échéances, livraisons et congés de l'équipe.", "Meetings, deadlines, releases and team leave.")} actions={<Button icon="ri-add-line" onClick={() => setEdit({ open: true, day: selDay })}>{t("Nouvel événement", "New event")}</Button>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Card pad={false}>
          <div className="flex items-center justify-between border-b border-trait px-4 py-3">
            <h2 className="font-manrope text-lg font-extrabold capitalize text-encre-900">{monthLabel}</h2>
            <div className="flex gap-1"><IconButton icon="ri-arrow-left-s-line" label={t("Mois précédent", "Previous month")} onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))} /><Button size="sm" variant="secondary" onClick={() => { const d = new Date(); d.setDate(1); setCursor(d); setSelDay(today); }}>{t("Aujourd'hui", "Today")}</Button><IconButton icon="ri-arrow-right-s-line" label={t("Mois suivant", "Next month")} onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))} /></div>
          </div>
          <div className="grid grid-cols-7 border-b border-trait bg-brume text-center text-xs font-bold uppercase text-encre-500">{wd.map((d) => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid grid-cols-7">
            {days.map((d) => { const k = isoDay(d); const ev = byDay[k] ?? []; const other = d.getMonth() !== cursor.getMonth(); return (
              <button key={k} onClick={() => setSelDay(k)} aria-label={k} className={`min-h-[5.5rem] border-b border-r border-trait p-1.5 text-left align-top hover:bg-azur-50 ${other ? "bg-brume/60 text-encre-300" : ""} ${selDay === k ? "ring-2 ring-inset ring-azur-600" : ""}`}>
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${k === today ? "bg-azur-600 text-white" : ""}`}>{d.getDate()}</span>
                <div className="mt-1 space-y-0.5">{ev.slice(0, 2).map((e) => <div key={e.id} className={`truncate rounded px-1 text-[11px] font-semibold ${e.type === "deadline" ? "bg-red-50 text-red-700" : e.type === "release" ? "bg-emerald-50 text-emerald-700" : e.type === "leave" ? "bg-amber-50 text-amber-800" : "bg-azur-50 text-azur-700"}`}>{e.title}</div>)}{ev.length > 2 && <div className="px-1 text-[11px] text-encre-500">+{ev.length - 2}</div>}</div>
              </button>); })}
          </div>
        </Card>
        <Card title={new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "full" }).format(new Date(selDay))} actions={<Button size="sm" variant="secondary" icon="ri-add-line" onClick={() => setEdit({ open: true, day: selDay })}>{t("Ajouter", "Add")}</Button>}>
          {dayEvents.length === 0 ? <Empty icon="ri-calendar-line" title={t("Rien de prévu", "Nothing planned")} /> : <ul className="space-y-3">{dayEvents.map((e) => (
            <li key={e.id} className="rounded-xl border border-trait p-3"><div className="flex items-start justify-between gap-2"><div><div className="font-semibold text-encre-900">{e.title}</div><div className="text-xs text-encre-500">{e.all_day || e.readonly ? t("Journée entière", "All day") : `${f.time(e.starts_at)}${e.ends_at ? ` → ${f.time(e.ends_at)}` : ""}`}{e.location ? ` · ${e.location}` : ""}</div></div><Pill tone={TYPE_TONE[e.type]}>{STATUS[e.type]?.[lang] ?? e.type}</Pill></div>
              {e.description && <p className="mt-2 text-sm text-encre-700">{e.description}</p>}
              {!e.readonly && <div className="mt-2 flex justify-end gap-1"><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setEdit({ open: true, ev: e })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cet événement ?", "Delete this event?"))) { if (await run(() => api.delete(`/os/events/${e.id}`), t("Événement supprimé", "Event deleted"))) st.reload(); } }} /></div>}</li>))}</ul>}
        </Card>
      </div>
      <FormModal open={edit.open} onClose={() => setEdit({ open: false })} size="lg" title={edit.ev ? t("Modifier l'événement", "Edit event") : t("Nouvel événement", "New event")}
        initial={edit.ev ? { ...edit.ev, starts_at: local(edit.ev.starts_at), ends_at: local(edit.ev.ends_at) } : { type: "meeting", starts_at: `${edit.day ?? today}T09:00`, ends_at: `${edit.day ?? today}T10:00` }}
        fields={[{ name: "title", label: t("Titre", "Title"), required: true, span: 2 }, { name: "type", label: "Type", type: "select", required: true, options: ["meeting", "deadline", "release", "other"].map((v) => ({ value: v, label: STATUS[v]?.[lang] ?? v })) }, { name: "location", label: t("Lieu ou lien", "Location or link") },
          { name: "starts_at", label: t("Début", "Start"), type: "datetime-local", required: true }, { name: "ends_at", label: t("Fin", "End"), type: "datetime-local" }, { name: "all_day", label: t("Journée entière", "All day"), type: "checkbox" },
          { name: "project_id", label: t("Projet", "Project"), type: "select", options: (projects.data ?? []).map((p) => ({ value: p.id, label: p.title })) }, { name: "attendees", label: t("Participants", "Attendees"), type: "multiselect", options: (team.data ?? []).map((u) => ({ value: u.id, label: u.full_name })) }, { name: "description", label: "Description", type: "textarea", rows: 3 }]}
        onSubmit={async (v) => { const b = { ...v, starts_at: new Date(v.starts_at).toISOString(), ends_at: v.ends_at ? new Date(v.ends_at).toISOString() : null, project_id: v.project_id || null, description: v.description || undefined, location: v.location || undefined }; const r = await run(() => (edit.ev ? api.patch(`/os/events/${edit.ev.id}`, b) : api.post("/os/events", b)), t("Événement enregistré", "Event saved")); if (r) st.reload(); return !!r; }} />
      {node}
    </>
  );
}
