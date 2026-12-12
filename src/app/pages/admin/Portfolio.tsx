import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/services/api";
import { Async, Button, Card, Empty, FormModal, IconButton, PageHeader, Pill, SearchBox, useAction, useConfirm, useFetch, useT, type FieldDef } from "../../kit";

const lines = (s: unknown) => (Array.isArray(s) ? s.join("\n") : "");
const fromLines = (s: string) => String(s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

export default function AdminPortfolio() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const st = useFetch<any[]>("/portfolio");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<{ open: boolean; item?: any }>({ open: false });
  useEffect(() => { if (params.get("new")) { setEdit({ open: true }); params.delete("new"); setParams(params, { replace: true }); } }, [params, setParams]);
  const own = (st.data ?? []).filter((p) => !String(p.id).startsWith("project-"));
  const linked = (st.data ?? []).filter((p) => String(p.id).startsWith("project-"));
  const rows = own.filter((p) => !q || `${p.title} ${p.category} ${p.client_name}`.toLowerCase().includes(q.toLowerCase()));
  const fields: FieldDef[] = [
    { name: "title", label: t("Titre", "Title"), required: true, span: 2 }, { name: "category", label: t("Catégorie", "Category") }, { name: "year", label: t("Année", "Year") },
    { name: "client_name", label: "Client" }, { name: "duration", label: t("Durée", "Duration") }, { name: "team_size", label: t("Taille de l'équipe", "Team size") },
    { name: "description", label: t("Résumé", "Summary"), type: "textarea", rows: 3 }, { name: "overview", label: t("Vue d'ensemble", "Overview"), type: "textarea" },
    { name: "challenge", label: t("Le défi", "Challenge"), type: "textarea", rows: 3 }, { name: "solution", label: t("La solution", "Solution"), type: "textarea", rows: 3 },
    { name: "results_text", label: t("Résultats (un par ligne)", "Results (one per line)"), type: "textarea", rows: 3, hint: t("Ne publiez que des chiffres vérifiables.", "Only publish verifiable figures.") },
    { name: "tech_stack", label: t("Technologies", "Tech stack"), type: "tags" },
    { name: "thumbnail_url", label: t("Image de couverture (URL)", "Cover image (URL)"), type: "url", span: 2 },
    { name: "gallery_text", label: t("Galerie (une URL par ligne)", "Gallery (one URL per line)"), type: "textarea", rows: 3 },
    { name: "video_url", label: t("Vidéo (URL)", "Video (URL)"), type: "url" }, { name: "live_url", label: t("Site en ligne (URL)", "Live site (URL)"), type: "url" },
    { name: "featured", label: t("Mettre en avant sur l'accueil", "Feature on home"), type: "checkbox" },
  ];
  const toBody = (v: Record<string, any>) => ({
    title: v.title, category: v.category || "", year: v.year || undefined, client_name: v.client_name || undefined, duration: v.duration || undefined, team_size: v.team_size || undefined,
    description: v.description || "", overview: v.overview || undefined, challenge: v.challenge || undefined, solution: v.solution || undefined,
    results: fromLines(v.results_text), tech_stack: (v.tech_stack ?? []).filter(Boolean), thumbnail_url: v.thumbnail_url || undefined, gallery: fromLines(v.gallery_text),
    video_url: v.video_url || undefined, live_url: v.live_url || undefined, featured: !!v.featured,
  });
  const initial = (p?: any) => p && { ...p, results_text: (p.results ?? []).map((r: any) => (typeof r === "string" ? r : [r.metric ?? r.value, r.label ?? r.description].filter(Boolean).join(" "))).join("\n"), gallery_text: lines(p.gallery), tech_stack: (p.tech_stack ?? []).map((x: any) => (typeof x === "string" ? x : x?.name)).filter(Boolean) };
  return (
    <>
      <PageHeader title={t("Réalisations", "Portfolio")} sub={t("Études de cas publiées sur le site public. Les projets publiés depuis la fiche projet apparaissent aussi sur le site.", "Case studies published on the public site. Projects published from the project page also appear on the site.")}
        actions={<><Button variant="secondary" icon="ri-external-link-line" onClick={() => window.open("/realisations", "_blank")}>{t("Voir sur le site", "View on site")}</Button><Button icon="ri-add-line" onClick={() => setEdit({ open: true })}>{t("Nouvelle réalisation", "New case study")}</Button></>} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} /></div>
      <Async state={st}>{() => rows.length === 0 ? <Card><Empty icon="ri-gallery-line" title={t("Aucune réalisation", "No case studies")} action={<Button onClick={() => setEdit({ open: true })}>{t("Créer une réalisation", "Create a case study")}</Button>} /></Card> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{rows.map((p) => (
          <article key={p.id} className="overflow-hidden rounded-2xl border border-trait bg-white shadow-n1">
            <div className="aspect-[16/9] bg-azur-50">{p.thumbnail_url ? <img src={p.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-azur-600"><i className="ri-image-line text-4xl" aria-hidden /></div>}</div>
            <div className="p-5"><div className="flex items-center gap-2">{p.category && <Pill tone="azur">{p.category}</Pill>}{p.featured && <Pill tone="violet">{t("En avant", "Featured")}</Pill>}</div>
              <h3 className="mt-2 font-manrope text-lg font-extrabold text-encre-900">{p.title}</h3><p className="mt-1 line-clamp-2 text-sm text-encre-500">{p.description}</p>
              <div className="mt-4 flex justify-end gap-1"><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setEdit({ open: true, item: p })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cette réalisation ?", "Delete this case study?"))) { if (await run(() => api.delete(`/portfolio/${p.id}`), t("Réalisation supprimée", "Case study deleted"))) st.reload(); } }} /></div></div>
          </article>))}</div>
      )}</Async>
      {linked.length > 0 && <p className="mt-6 text-sm text-encre-500">{linked.length} {t("projet(s) publié(s) depuis les fiches projet apparaissent aussi sur le site.", "project(s) published from project pages also appear on the site.")}</p>}
      <FormModal open={edit.open} onClose={() => setEdit({ open: false })} size="lg" title={edit.item ? t("Modifier la réalisation", "Edit case study") : t("Nouvelle réalisation", "New case study")} fields={fields} initial={initial(edit.item)}
        onSubmit={async (v) => { const r = await run(() => (edit.item ? api.patch(`/portfolio/${edit.item.id}`, toBody(v)) : api.post("/portfolio", toBody(v))), t("Enregistré", "Saved")); if (r) st.reload(); return !!r; }} />
      {node}
    </>
  );
}
