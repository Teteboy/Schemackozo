import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "@/services/api";
import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Badge, Btn, Container, SectionHead } from "../ui";
import { img } from "../content";
import PageHero from "./PageHero";
import NotFound from "./NotFound";

interface Item {
  id: string; title: string; category: string; description: string; thumbnail_url?: string | null;
  tech_stack?: unknown[]; year?: string | null; client_name?: string | null; duration?: string | null; team_size?: string | null;
  video_url?: string | null; video_type?: string | null; live_url?: string | null; overview?: string | null;
  challenge?: string | null; solution?: string | null; results?: unknown[]; gallery?: unknown[];
}
const techName = (t: unknown) => (typeof t === "string" ? t : (t as { name?: string })?.name ?? "");
const asText = (r: unknown) => (typeof r === "string" ? r : [(r as any)?.metric ?? (r as any)?.value, (r as any)?.label ?? (r as any)?.description].filter(Boolean).join(" "));

export function RealisationsList() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Réalisations", en: "Our work" }));
  const [items, setItems] = useState<Item[] | null>(null);
  const [cat, setCat] = useState("all");
  useEffect(() => { api.get("/portfolio").then((r) => setItems(r.data.data)).catch(() => setItems([])); }, []);
  const cats = useMemo(() => Array.from(new Set((items ?? []).map((i) => i.category).filter(Boolean))), [items]);
  const shown = (items ?? []).filter((i) => cat === "all" || i.category === cat);
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "Réalisations", en: "Our work" }) }]} eyebrow={tr({ fr: "Réalisations", en: "Our work" })} title={tr({ fr: "Des projets livrés, avec leurs résultats", en: "Delivered projects, with their results" })} lead={tr({ fr: "Chaque étude de cas présente le contexte, la solution et les résultats mesurés.", en: "Each case study presents the context, the solution and measured results." })} />
      <section className="py-14"><Container>
        {items === null ? <p className="text-encre-500" role="status">{tr({ fr: "Chargement…", en: "Loading…" })}</p> : items.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-trait p-10 text-center"><img src={img("coding-team", true)} alt="" className="mx-auto mb-6 h-40 w-full rounded-2xl object-cover" /><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Les études de cas arrivent", en: "Case studies are coming" })}</h2><p className="mt-2 text-encre-700">{tr({ fr: "Nous publions nos réalisations au fur et à mesure de leur validation par nos clients.", en: "We publish our projects as clients validate them." })}</p><div className="mt-6"><Btn to="/contact" arrow>{tr({ fr: "Parler de votre projet", en: "Discuss your project" })}</Btn></div></div>
        ) : (
          <>
            {cats.length > 1 && <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={tr({ fr: "Filtrer", en: "Filter" })}>{["all", ...cats].map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${cat === c ? "border-azur-600 bg-azur-600 text-white" : "border-trait-fort text-encre-700 hover:border-azur-600"}`}>{c === "all" ? tr({ fr: "Tous", en: "All" }) : c}</button>)}</div>}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{shown.map((w) => (
              <Link key={w.id} to={`/realisations/${w.id}`} className="group overflow-hidden rounded-2xl border border-trait bg-white transition-all hover:-translate-y-1 hover:shadow-n2">
                <div className="aspect-[16/10] overflow-hidden bg-azur-50"><img src={w.thumbnail_url || img("team-table", true)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
                <div className="p-5"><Badge>{w.category}</Badge><h3 className="mt-3 font-manrope text-lg font-extrabold text-encre-900">{w.title}</h3><p className="mt-2 line-clamp-2 text-sm text-encre-500">{w.description}</p></div>
              </Link>))}</div>
          </>
        )}
      </Container></section>
    </>
  );
}

function embed(url: string, type?: string | null) {
  if (type === "youtube" || /youtu/.test(url)) { const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? `https://www.youtube.com/embed/${m[1]}` : null; }
  if (type === "vimeo" || /vimeo/.test(url)) { const m = url.match(/(\d{6,})/); return m ? `https://player.vimeo.com/video/${m[1]}` : null; }
  return null;
}

export function RealisationDetail() {
  const { id } = useParams();
  const { tr } = useSite();
  const [it, setIt] = useState<Item | null | undefined>(undefined);
  useEffect(() => { setIt(undefined); api.get(`/portfolio/${id}`).then((r) => setIt(r.data.data)).catch(() => setIt(null)); }, [id]);
  usePageMeta(it?.title ?? tr({ fr: "Réalisation", en: "Project" }), it?.description);
  if (it === undefined) return <Container className="py-32"><p role="status" className="text-encre-500">{tr({ fr: "Chargement…", en: "Loading…" })}</p></Container>;
  if (it === null) return <NotFound />;
  const src = it.video_url ? embed(it.video_url, it.video_type) : null;
  const facts = [[tr({ fr: "Client", en: "Client" }), it.client_name], [tr({ fr: "Année", en: "Year" }), it.year], [tr({ fr: "Durée", en: "Duration" }), it.duration], [tr({ fr: "Équipe", en: "Team" }), it.team_size]].filter(([, v]) => v);
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { to: "/realisations", label: tr({ fr: "Réalisations", en: "Our work" }) }, { label: it.title }]} eyebrow={it.category} title={it.title} lead={it.description} image={{ src: it.thumbnail_url || img("team-table"), alt: it.title }} />
      <section className="py-14"><Container className="grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {it.overview && <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Vue d'ensemble", en: "Overview" })}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-encre-700">{it.overview}</p></div>}
          {it.challenge && <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Le défi", en: "The challenge" })}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-encre-700">{it.challenge}</p></div>}
          {it.solution && <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "La solution", en: "The solution" })}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-encre-700">{it.solution}</p></div>}
          {!!it.results?.length && <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Résultats", en: "Results" })}</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{it.results.map((r, i) => <li key={i} className="rounded-xl border border-trait bg-brume p-4 text-encre-900">{asText(r)}</li>)}</ul></div>}
          {src && <div><h2 className="font-manrope text-2xl font-extrabold text-encre-900">{tr({ fr: "Démonstration", en: "Demo" })}</h2><div className="mt-3 aspect-video overflow-hidden rounded-2xl border border-trait"><iframe src={src} title={it.title} className="h-full w-full" allowFullScreen loading="lazy" /></div></div>}
          {!!it.gallery?.length && <div className="grid gap-4 sm:grid-cols-2">{it.gallery.map((g, i) => { const u = typeof g === "string" ? g : (g as any)?.url; return u ? <img key={i} src={u} alt="" loading="lazy" className="rounded-2xl border border-trait" /> : null; })}</div>}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-2xl border border-trait p-6"><SectionHead title={tr({ fr: "Fiche projet", en: "Project facts" })} />
            <dl className="mt-4 space-y-3 text-sm">{facts.map(([k, v]) => <div key={String(k)} className="flex justify-between gap-4 border-b border-trait pb-2"><dt className="text-encre-500">{k}</dt><dd className="font-semibold text-encre-900">{v}</dd></div>)}</dl>
            {!!it.tech_stack?.length && <div className="mt-4 flex flex-wrap gap-2">{it.tech_stack.map((t, i) => <span key={i} className="rounded-md bg-azur-50 px-2 py-1 font-mono text-xs text-azur-800">{techName(t)}</span>)}</div>}
            {it.live_url && <div className="mt-5"><Btn href={it.live_url} variant="secondary" className="w-full" target="_blank" rel="noopener noreferrer">{tr({ fr: "Voir le site", en: "Visit site" })}</Btn></div>}
          </div>
          <div className="rounded-2xl bg-nuit-900 p-6 text-white"><h3 className="font-manrope text-lg font-extrabold">{tr({ fr: "Un projet similaire ?", en: "A similar project?" })}</h3><div className="mt-4"><Btn to="/devis" variant="light" arrow>{tr({ fr: "Demander un devis", en: "Request a quote" })}</Btn></div></div>
        </aside>
      </Container></section>
    </>
  );
}
