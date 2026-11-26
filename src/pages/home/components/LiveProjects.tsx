import { useEffect, useMemo, useState } from "react";
import api from "@/services/api";

type LiveProject = {
  id: string;
  title: string;
  description?: string;
  stage?: string;
  thumbnail_url?: string;
  video_url?: string;
  video_type?: string;
  tech_stack?: string[];
  featured?: boolean;
  live_url?: string | null;
};

export default function LiveProjects() {
  const [items, setItems] = useState<LiveProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    api
      .get("/portfolio")
      .then((res) => {
        if (!mounted) return;
        const data: LiveProject[] = res.data?.data ?? [];

        // Backend returns `live_url` for portfolio_items; for projects it sets live_url: null.
        // Treat items with a non-empty live_url as "live".
        const live = data.filter((p) => !!p.live_url);

        // If nothing is flagged live, fallback to newest items (so the section never looks empty).
        setItems(live.length > 0 ? live : data.slice(0, 6));
      })
      .catch(() => {
        if (!mounted) return;
        setItems([]);
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const shown = useMemo(() => items.slice(0, 4), [items]);

  return (
    <section className="bg-deep-black px-4 md:px-12 lg:px-20 py-16">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-electric-blue/25 bg-electric-blue/5 text-electric-blue font-semibold text-xs uppercase tracking-[0.2em]">
            <span className="w-2 h-2 rounded-full bg-electric-blue animate-glow-pulse" />
            Fortified Deployments
          </div>
          <h2
            className="mt-4 font-black text-white leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(2.2rem, 4vw, 3.25rem)" }}
          >
            Hardened Systems in Production
          </h2>
          <p className="mt-4 text-silver-dim max-w-2xl">
            Real-world implementations of our security-first engineering. We build high-stakes systems for fintech, healthcare, and AI that never compromise on data integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <div className="text-silver-dim">Loading live project…</div>
          ) : shown.length === 0 ? (
            <div className="text-silver-dim">No live project found.</div>
          ) : (
            shown.slice(0, 1).map((p) => (
              <div
                key={p.id}
                className="group relative rounded-2xl overflow-hidden border border-dark-border bg-dark-panel/30"
              >
                <div className="relative h-52">
    <img
      src={convertDriveLink(p.thumbnail_url) || ""}
      alt={p.title}
      className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity duration-300"
      />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/40 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="text-xs px-3 py-1.5 rounded-full bg-electric-blue/10 text-electric-blue border border-electric-blue/20 font-medium">
                      Live
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-white font-black text-xl" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {p.title}
                  </h3>
                  <p className="text-silver-dim text-sm mt-2 line-clamp-2">{p.description}</p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {(p.tech_stack || []).slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-xs px-2 py-0.5 rounded bg-electric-blue/10 text-electric-blue border border-electric-blue/20"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {p.live_url ? (
                      <a
                        href={p.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-electric-blue text-sm font-semibold hover:text-white transition-colors"
                      >
                        Visit
                        <i className="ri-arrow-right-line text-xs" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

