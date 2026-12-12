import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Avatar, Button, Card, DataTable, Drawer, Empty, FormModal, inputCls, PageHeader, Pill, Segmented, SearchBox, SelectBox, STATUS, StatusPill, useAction, useConfirm, useFetch, useFmt, useT, type FieldDef } from "../../kit";
import { useSite } from "@/site/lang";

const COLS = ["backlog", "todo", "in_progress", "review", "done"] as const;
const PRIO_TONE: Record<string, any> = { low: "gris", medium: "azur", high: "ambre", urgent: "rouge" };

export default function OsTasks() {
  const { t } = useT();
  const { lang } = useSite();
  const f = useFmt();
  const { user } = useAuth() as any;
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"board" | "list">("board");
  const [mine, setMine] = useState(false);
  const [q, setQ] = useState("");
  const [project, setProject] = useState("");
  const st = useFetch<any[]>(`/os/tasks?${new URLSearchParams({ ...(mine ? { mine: "true" } : {}), ...(project ? { project_id: project } : {}) })}`);
  const team = useFetch<any[]>("/users/team");
  const projects = useFetch<any[]>("/projects");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [edit, setEdit] = useState<{ open: boolean; task?: any; status?: string }>({ open: false });
  const [sel, setSel] = useState<string | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [drag, setDrag] = useState<string | null>(null);
  useEffect(() => { if (st.data) setRows(st.data); }, [st.data]);
  useEffect(() => { if (params.get("new")) { setEdit({ open: true }); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const shown = useMemo(() => rows.filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const fields: FieldDef[] = [
    { name: "title", label: t("Titre", "Title"), required: true, span: 2 }, { name: "description", label: "Description", type: "textarea", rows: 4 },
    { name: "project_id", label: t("Projet", "Project"), type: "select", options: (projects.data ?? []).map((p) => ({ value: p.id, label: p.title })) },
    { name: "assignee_id", label: t("Responsable", "Assignee"), type: "select", options: (team.data ?? []).map((u) => ({ value: u.id, label: u.full_name })) },
    { name: "status", label: t("Statut", "Status"), type: "select", required: true, options: COLS.map((s) => ({ value: s, label: STATUS[s]?.[lang] ?? s })) },
    { name: "priority", label: t("Priorité", "Priority"), type: "select", required: true, options: ["low", "medium", "high", "urgent"].map((s) => ({ value: s, label: STATUS[s]?.[lang] ?? s })) },
    { name: "due_date", label: t("Échéance", "Due date"), type: "date" }, { name: "estimate_minutes", label: t("Estimation (minutes)", "Estimate (minutes)"), type: "number", min: 0 },
    { name: "labels", label: t("Étiquettes", "Labels"), type: "tags" },
  ];
  const body = (v: Record<string, any>) => ({ ...v, project_id: v.project_id || null, assignee_id: v.assignee_id || null, due_date: v.due_date || null, estimate_minutes: v.estimate_minutes === "" ? null : v.estimate_minutes, labels: (v.labels ?? []).filter(Boolean), description: v.description || undefined });
  const move = async (id: string, status: string) => {
    const col = rows.filter((r) => r.status === status && r.id !== id);
    const next = rows.map((r) => (r.id === id ? { ...r, status } : r));
    setRows(next);
    const items = [...col.map((r) => r.id), id].map((tid, position) => ({ id: tid, status, position }));
    if (!(await run(() => api.post("/os/tasks/reorder", { items })))) st.reload();
  };
  const card = (r: any) => (
    <li key={r.id} draggable onDragStart={() => setDrag(r.id)} onDragEnd={() => setDrag(null)} className={`cursor-grab rounded-xl border border-trait bg-white p-3 shadow-n1 active:cursor-grabbing ${drag === r.id ? "opacity-50" : ""}`}>
      <button onClick={() => setSel(r.id)} className="block w-full text-left"><div className="text-sm font-semibold text-encre-900">{r.title}</div>
        {r.project_title && <div className="mt-0.5 truncate text-xs text-encre-500">{r.project_title}</div>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5"><Pill tone={PRIO_TONE[r.priority]}>{STATUS[r.priority]?.[lang] ?? r.priority}</Pill>{r.due_date && <Pill tone={new Date(r.due_date) < new Date() && r.status !== "done" ? "rouge" : "gris"}>{f.date(r.due_date)}</Pill>}{(r.labels ?? []).map((l: string) => <Pill key={l} tone="violet">{l}</Pill>)}
          {r.assignee_name && <span className="ml-auto"><Avatar name={r.assignee_name} src={r.assignee_avatar} size={24} /></span>}</div></button>
    </li>
  );
  return (
    <>
      <PageHeader title={t("Tâches", "Tasks")} sub={t("Planifiez, assignez et suivez le travail de l'équipe.", "Plan, assign and track team work.")}
        actions={<Button icon="ri-add-line" onClick={() => setEdit({ open: true })}>{t("Nouvelle tâche", "New task")}</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} onChange={setQ} />
        <SelectBox label={t("Projet", "Project")} value={project} onChange={setProject} options={[{ value: "", label: t("Tous les projets", "All projects") }, ...(projects.data ?? []).map((p) => ({ value: p.id, label: p.title }))]} />
        <label className="flex items-center gap-2 text-sm font-semibold text-encre-700"><input type="checkbox" className="h-4 w-4 accent-azur-600" checked={mine} onChange={(e) => setMine(e.target.checked)} />{t("Mes tâches", "My tasks")}</label>
        <div className="ml-auto"><Segmented value={view} onChange={setView} options={[{ value: "board", label: <><i className="ri-kanban-view" aria-hidden /> {t("Tableau", "Board")}</> }, { value: "list", label: <><i className="ri-list-check" aria-hidden /> {t("Liste", "List")}</> }]} /></div>
      </div>
      <Async state={st}>{() => view === "board" ? (
        <div className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-5 [&>*]:min-w-[14rem]">
          {COLS.map((c) => { const items = shown.filter((r) => r.status === c); return (
            <section key={c} aria-label={STATUS[c]?.[lang]} onDragOver={(e) => e.preventDefault()} onDrop={() => drag && move(drag, c)} className="rounded-2xl bg-brume p-3">
              <header className="mb-3 flex items-center justify-between"><h2 className="text-sm font-extrabold text-encre-900">{STATUS[c]?.[lang] ?? c} <span className="font-semibold text-encre-500">{items.length}</span></h2><button aria-label={t("Ajouter", "Add")} onClick={() => setEdit({ open: true, status: c })} className="text-encre-500 hover:text-azur-600"><i className="ri-add-line" aria-hidden /></button></header>
              <ul className="space-y-2.5">{items.map(card)}</ul>
            </section>); })}
        </div>
      ) : (
        <Card pad={false}><DataTable rows={shown} onRowClick={(r) => setSel(r.id)} empty={<Empty icon="ri-checkbox-circle-line" title={t("Aucune tâche", "No tasks")} />} columns={[
          { key: "t", header: t("Tâche", "Task"), sort: (r) => r.title, render: (r) => <div><div className="font-semibold text-encre-900">{r.title}</div><div className="text-xs text-encre-500">{r.project_title ?? ""}</div></div> },
          { key: "s", header: t("Statut", "Status"), sort: (r) => r.status, render: (r) => <StatusPill value={r.status} /> },
          { key: "p", header: t("Priorité", "Priority"), render: (r) => <Pill tone={PRIO_TONE[r.priority]}>{STATUS[r.priority]?.[lang] ?? r.priority}</Pill> },
          { key: "a", header: t("Responsable", "Assignee"), render: (r) => r.assignee_name ?? "—" },
          { key: "d", header: t("Échéance", "Due"), sort: (r) => r.due_date ?? "", render: (r) => f.date(r.due_date) },
        ]} /></Card>
      )}</Async>
      <FormModal open={edit.open} onClose={() => setEdit({ open: false })} size="lg" title={edit.task ? t("Modifier la tâche", "Edit task") : t("Nouvelle tâche", "New task")} fields={fields}
        initial={edit.task ? { ...edit.task, due_date: edit.task.due_date?.slice(0, 10) } : { status: edit.status ?? "todo", priority: "medium", assignee_id: user?.id }}
        onSubmit={async (v) => { const r = await run(() => (edit.task ? api.patch(`/os/tasks/${edit.task.id}`, body(v)) : api.post("/os/tasks", body(v))), t("Tâche enregistrée", "Task saved")); if (r) st.reload(); return !!r; }} />
      <TaskDrawer id={sel} onClose={() => setSel(null)} onChanged={st.reload} onEdit={(task) => { setSel(null); setEdit({ open: true, task }); }} onDelete={async (task) => { if (await confirm(t("Supprimer cette tâche ?", "Delete this task?"))) { if (await run(() => api.delete(`/os/tasks/${task.id}`), t("Tâche supprimée", "Task deleted"))) { setSel(null); st.reload(); } } }} />
      {node}
    </>
  );
}

function TaskDrawer({ id, onClose, onChanged, onEdit, onDelete }: { id: string | null; onClose: () => void; onChanged: () => void; onEdit: (t: any) => void; onDelete: (t: any) => void }) {
  const { t, lang } = useT();
  const f = useFmt();
  const st = useFetch<any>(id ? `/os/tasks/${id}` : null);
  const { run } = useAction();
  const [comment, setComment] = useState("");
  const [mins, setMins] = useState("");
  const log = async (task: any) => {
    const m = Math.round(Number(mins) * 60);
    if (!m) return;
    if (await run(() => api.post("/os/time", { task_id: task.id, project_id: task.project_id || null, date: new Date().toISOString().slice(0, 10), minutes: m, billable: true }), t("Temps enregistré", "Time logged"))) { setMins(""); st.reload(); }
  };
  return (
    <Drawer open={!!id} onClose={onClose} title={t("Tâche", "Task")} width="max-w-xl">
      <Async state={st}>{(d) => (
        <div className="space-y-5">
          <div><h2 className="font-manrope text-xl font-extrabold text-encre-900">{d.title}</h2><div className="mt-2 flex flex-wrap gap-2"><StatusPill value={d.status} /><Pill tone={PRIO_TONE[d.priority]}>{STATUS[d.priority]?.[lang] ?? d.priority}</Pill>{d.due_date && <Pill>{f.date(d.due_date)}</Pill>}</div></div>
          {d.description && <p className="whitespace-pre-wrap text-sm text-encre-700">{d.description}</p>}
          <dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-xs text-encre-500">{t("Responsable", "Assignee")}</dt><dd className="font-semibold">{d.assignee_name ?? "—"}</dd></div><div><dt className="text-xs text-encre-500">{t("Projet", "Project")}</dt><dd className="font-semibold">{d.project_title ?? "—"}</dd></div>
            <div><dt className="text-xs text-encre-500">{t("Temps enregistré", "Time logged")}</dt><dd className="font-semibold">{f.hours(d.logged_minutes)}{d.estimate_minutes ? ` / ${f.hours(d.estimate_minutes)}` : ""}</dd></div></dl>
          <div className="flex gap-2"><input type="number" step="0.25" min="0" aria-label={t("Heures", "Hours")} placeholder={t("Heures", "Hours")} className={`${inputCls} !mt-0 w-28`} value={mins} onChange={(e) => setMins(e.target.value)} /><Button variant="secondary" icon="ri-timer-line" onClick={() => log(d)}>{t("Saisir du temps", "Log time")}</Button>
            <div className="ml-auto flex gap-2"><Button variant="secondary" icon="ri-edit-line" onClick={() => onEdit(d)}>{t("Modifier", "Edit")}</Button><Button variant="danger" icon="ri-delete-bin-line" aria-label={t("Supprimer", "Delete")} onClick={() => onDelete(d)} /></div></div>
          <div><h3 className="mb-2 font-manrope text-sm font-extrabold text-encre-900">{t("Commentaires", "Comments")}</h3>
            <ul className="space-y-3">{d.comments.map((c: any) => <li key={c.id} className="rounded-lg bg-brume p-3 text-sm"><div className="text-xs text-encre-500">{c.author_name} · {f.ago(c.created_at)}</div><p className="mt-1 whitespace-pre-wrap">{c.body}</p></li>)}</ul>
            <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!comment.trim()) return; if (await run(() => api.post(`/os/tasks/${d.id}/comments`, { body: comment }))) { setComment(""); st.reload(); onChanged(); } }}>
              <input aria-label={t("Commentaire", "Comment")} className={`${inputCls} !mt-0`} placeholder={t("Ajouter un commentaire…", "Add a comment…")} value={comment} onChange={(e) => setComment(e.target.value)} /><Button type="submit">{t("Publier", "Post")}</Button></form></div>
        </div>
      )}</Async>
    </Drawer>
  );
}
