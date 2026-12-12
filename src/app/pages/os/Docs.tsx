import { Fragment, ReactNode, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Button, Card, Empty, FormModal, PageHeader, Pill, SearchBox, Segmented, STATUS, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";
import { useSite } from "@/site/lang";

const CATS = ["annonce", "procedure", "runbook", "produit", "rh"];
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "document";

/** Rendu Markdown minimal et sûr (aucun HTML brut injecté). */
function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const tk = m[0];
    if (tk.startsWith("**")) out.push(<strong key={i++}>{tk.slice(2, -2)}</strong>);
    else if (tk.startsWith("`")) out.push(<code key={i++} className="rounded bg-brume px-1 py-0.5 text-[0.9em]">{tk.slice(1, -1)}</code>);
    else { const [, label, url] = /\[([^\]]+)\]\(([^)]+)\)/.exec(tk)!.slice(0, 3).concat(m[2]) as any; out.push(<a key={i++} href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-azur-600 underline">{label}</a>); }
    last = m.index + tk.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
export function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let list: string[] = [], code: string[] | null = null, ordered = false;
  const flush = () => { if (list.length) { const L = ordered ? "ol" : "ul"; blocks.push(<L key={blocks.length} className={`my-3 space-y-1 pl-6 ${ordered ? "list-decimal" : "list-disc"}`}>{list.map((x, i) => <li key={i}>{inline(x)}</li>)}</L>); list = []; } };
  lines.forEach((ln) => {
    if (ln.startsWith("```")) { if (code) { blocks.push(<pre key={blocks.length} className="my-3 overflow-x-auto rounded-lg bg-nuit-900 p-4 text-sm text-white"><code>{code.join("\n")}</code></pre>); code = null; } else { flush(); code = []; } return; }
    if (code) { code.push(ln); return; }
    const h = /^(#{1,3})\s+(.*)/.exec(ln);
    const ul = /^[-*]\s+(.*)/.exec(ln), ol = /^\d+\.\s+(.*)/.exec(ln);
    if (ul || ol) { const isO = !!ol; if (list.length && isO !== ordered) flush(); ordered = isO; list.push((ul ?? ol)![1]); return; }
    flush();
    if (h) { const cls = ["", "mt-6 text-2xl", "mt-5 text-xl", "mt-4 text-lg"][h[1].length]; blocks.push(<h2 key={blocks.length} className={`${cls} font-manrope font-extrabold text-encre-900`}>{inline(h[2])}</h2>); }
    else if (ln.startsWith("> ")) blocks.push(<blockquote key={blocks.length} className="my-3 border-l-4 border-azur-600 bg-azur-50 px-4 py-2 text-encre-700">{inline(ln.slice(2))}</blockquote>);
    else if (ln.trim()) blocks.push(<p key={blocks.length} className="my-2 leading-relaxed text-encre-700">{inline(ln)}</p>);
  });
  flush();
  return <Fragment>{blocks}</Fragment>;
}

export function DocFormModal({ open, onClose, item, onSaved }: { open: boolean; onClose: () => void; item?: any; onSaved: (d?: any) => void }) {
  const { t, lang } = useT();
  const { run } = useAction();
  return (
    <FormModal open={open} onClose={onClose} size="lg" title={item ? t("Modifier le document", "Edit document") : t("Nouveau document", "New document")} initial={item ?? { category: "procedure" }}
      fields={[{ name: "title", label: t("Titre", "Title"), required: true, span: 2 }, { name: "category", label: t("Catégorie", "Category"), type: "select", required: true, options: CATS.map((c) => ({ value: c, label: STATUS[c]?.[lang] ?? c })) }, { name: "pinned", label: t("Épingler", "Pin"), type: "checkbox" }, { name: "body", label: t("Contenu (Markdown)", "Content (Markdown)"), type: "textarea", rows: 14, hint: t("# Titre, **gras**, `code`, listes, > citation, [lien](https://…)", "# Heading, **bold**, `code`, lists, > quote, [link](https://…)") }]}
      onSubmit={async (v) => { const b = { title: v.title, category: v.category, pinned: !!v.pinned, body: v.body ?? "", ...(item ? {} : { slug: `${slugify(v.title)}-${Date.now().toString(36).slice(-4)}` }) }; const r = await run<any>(() => (item ? api.patch(`/os/docs/${item.id}`, b) : api.post("/os/docs", b)), t("Document enregistré", "Document saved")); if (r) onSaved(r); return !!r; }} />
  );
}

export function OsDocs() {
  const { t, lang } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const st = useFetch<any[]>("/os/docs");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState(false);
  const rows = (st.data ?? []).filter((d) => (cat === "all" || d.category === cat) && (!q || `${d.title} ${d.body}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title={t("Base de connaissances", "Knowledge base")} sub={t("Procédures, runbooks, annonces et documentation interne.", "Procedures, runbooks, announcements and internal documentation.")} actions={<Button icon="ri-add-line" onClick={() => setOpen(true)}>{t("Nouveau document", "New document")}</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3"><SearchBox value={q} onChange={setQ} /><Segmented value={cat} onChange={setCat} options={[{ value: "all", label: t("Tous", "All") }, ...CATS.map((c) => ({ value: c, label: STATUS[c]?.[lang] ?? c }))]} /></div>
      <Async state={st}>{() => rows.length === 0 ? <Card><Empty icon="ri-book-open-line" title={t("Aucun document", "No documents")} /></Card> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned)).map((d) => (
          <Link key={d.id} to={`/os/docs/${d.id}`} className="block rounded-2xl border border-trait bg-white p-5 shadow-n1 transition hover:border-azur-600 hover:shadow-n2">
            <div className="flex items-center gap-2">{d.pinned && <i className="ri-pushpin-2-fill text-azur-600" aria-label={t("Épinglé", "Pinned")} />}<Pill tone={STATUS[d.category]?.tone}>{STATUS[d.category]?.[lang] ?? d.category}</Pill></div>
            <h2 className="mt-2 font-manrope text-lg font-extrabold text-encre-900">{d.title}</h2><p className="mt-1 line-clamp-2 text-sm text-encre-500">{String(d.body).replace(/[#*`>\[\]]/g, "").slice(0, 160)}</p><p className="mt-3 text-xs text-encre-500">{t("Mis à jour", "Updated")} {f.date(d.updated_at)}</p></Link>))}</div>)}</Async>
      <DocFormModal open={open} onClose={() => setOpen(false)} onSaved={(d) => nav(`/os/docs/${d.id}`)} />
    </>
  );
}

export function OsDocDetail() {
  const { id } = useParams();
  const { t, lang } = useT();
  const f = useFmt();
  const nav = useNavigate();
  const st = useFetch<any>(`/os/docs/${id}`);
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [edit, setEdit] = useState(false);
  return (
    <Async state={st}>{(d) => (
      <>
        <PageHeader back={{ to: "/os/docs", label: t("Base de connaissances", "Knowledge base") }} title={d.title} sub={<span className="flex items-center gap-2"><Pill tone={STATUS[d.category]?.tone}>{STATUS[d.category]?.[lang] ?? d.category}</Pill>{t("Mis à jour", "Updated")} {f.dateTime(d.updated_at)}</span>}
          actions={<><Button variant="secondary" icon={d.pinned ? "ri-pushpin-2-fill" : "ri-pushpin-2-line"} onClick={async () => { if (await run(() => api.patch(`/os/docs/${d.id}`, { pinned: !d.pinned }))) st.reload(); }}>{d.pinned ? t("Désépingler", "Unpin") : t("Épingler", "Pin")}</Button><Button variant="secondary" icon="ri-edit-line" onClick={() => setEdit(true)}>{t("Modifier", "Edit")}</Button><Button variant="danger" icon="ri-delete-bin-line" aria-label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer ce document ?", "Delete this document?"))) { if (await run(() => api.delete(`/os/docs/${d.id}`), t("Document supprimé", "Document deleted"))) nav("/os/docs"); } }} /></>} />
        <Card><article className="max-w-3xl">{d.body ? <Markdown text={d.body} /> : <Empty icon="ri-file-text-line" title={t("Document vide", "Empty document")} />}</article></Card>
        <DocFormModal open={edit} onClose={() => setEdit(false)} item={d} onSaved={() => st.reload()} />
        {node}
      </>
    )}</Async>
  );
}
export default OsDocs;
