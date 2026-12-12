import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CITIES, WORLD_DOTS } from "./worldDots";
import { useSite } from "./lang";
import { LOGO } from "./content";

/** Carte du monde pointillée : Yaoundé au centre, nos expertises reliées au reste du monde. */
const VB = { x: 110, y: 92, w: 850, h: 312 };
export const HUB = CITIES.yaounde;

export type Node = { anchor?: "left"; dfr: string; den: string; id: string; city: keyof typeof CITIES; icon: string; fr: string; en: string; to: string; tone: string };
export const NODES: Node[] = [
  { id: "saas", dfr: 'Plateformes multi-clients conçues, hébergées et exploitées avec vous.', den: 'Multi-tenant platforms designed, hosted and run with you.', city: "paris", icon: "ri-cloud-line", fr: "SaaS", en: "SaaS", to: "/services", tone: "#0872C8" },
  { id: "fintech", dfr: 'Paiement mobile (Orange Money, MTN MoMo), facturation et portefeuilles.', den: 'Mobile money (Orange Money, MTN MoMo), invoicing and wallets.', city: "newyork", icon: "ri-bank-card-line", fr: "Fintech", en: "Fintech", to: "/solutions", tone: "#1F9D6B" },
  { id: "ia", dfr: 'Assistants, extraction de documents et automatisations branchés sur vos données.', den: 'Assistants, document extraction and automations wired to your data.', city: "sanfran", icon: "ri-sparkling-2-line", fr: "IA appliquée", en: "Applied AI", to: "/services", tone: "#7C5CD6" },
  { id: "tools", dfr: 'Stocks, RH, suivi de projets : les logiciels de votre quotidien.', den: 'Inventory, HR, project tracking: the software of your daily work.', city: "saopaulo", icon: "ri-tools-line", fr: "Outils métier", en: "Business tools", to: "/solutions", tone: "#C4570A" },
  { id: "secu", dfr: "Audits, tests d'intrusion et cartographie des risques de votre système.", den: 'Audits, penetration tests and risk mapping of your systems.', city: "dubai", icon: "ri-shield-keyhole-line", fr: "Cybersécurité", en: "Cybersecurity", to: "/cartographie", tone: "#D7263D" },
  { id: "mobile", dfr: 'Applications iOS et Android, mode hors ligne et paiements intégrés.', den: 'iOS and Android apps, offline mode and built-in payments.', city: "singapore", icon: "ri-smartphone-line", fr: "Applications mobiles", en: "Mobile apps", to: "/services", tone: "#0872C8" },
  { anchor: "left", id: "solutions", dfr: 'Un besoin hors catalogue ? Nous le cadrons, le chiffrons et le livrons.', den: 'Needs beyond the catalogue? We scope, price and deliver it.', city: "tokyo", icon: "ri-puzzle-2-line", fr: "Solutions sur mesure", en: "Custom solutions", to: "/solutions", tone: "#1F9D6B" },
  { anchor: "left", id: "cloud", dfr: 'Déploiement, supervision et sauvegardes pour des services toujours disponibles.', den: 'Deployment, monitoring and backups for always-on services.', city: "sydney", icon: "ri-server-line", fr: "Cloud et DevOps", en: "Cloud and DevOps", to: "/services", tone: "#7C5CD6" },
];
export const QUIET = ["lagos", "nairobi", "capetown", "london", "mumbai"] as const;

export const arc = (to: readonly [number, number]) => {
  const [x1, y1] = HUB, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  return `M${x1} ${y1} Q${mx} ${my - dist * 0.32} ${x2} ${y2}`;
};
const pct = (p: readonly [number, number]) => ({ left: `${((p[0] - VB.x) / VB.w) * 100}%`, top: `${((p[1] - VB.y) / VB.h) * 100}%` });

export default function HeroWorld() {
  const { lang } = useSite();
  const [still, setStill] = useState(false);
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [clock, setClock] = useState("");
  useEffect(() => {
    const f = () => setClock(new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Douala" }).format(new Date()));
    f(); const t = window.setInterval(f, 1000); return () => window.clearInterval(t);
  }, []);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(m.matches);
    const f = () => setStill(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  // Parcours automatique des expertises, suspendu au survol ou à la sélection manuelle.
  useEffect(() => {
    if (still || paused || hover !== null) return;
    const t = window.setInterval(() => setSel((i) => (i + 1) % NODES.length), 3800);
    return () => window.clearInterval(t);
  }, [still, paused, hover]);

  const label = (n: Node) => (lang === "fr" ? n.fr : n.en);
  const cur = hover ?? sel;
  const node = NODES[cur];
  const onMove = (e: React.PointerEvent) => {
    const el = stage.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const pick = (i: number) => { setSel(i); setPaused(true); };

  return (
    <div aria-label={lang === "fr" ? "Carte du monde reliant nos expertises depuis Yaoundé" : "World map linking our expertise from Yaoundé"}>
      <style>{`
        @keyframes hw-flow { to { stroke-dashoffset: -28; } }
        @keyframes hw-ring { 0% { transform: scale(.4); opacity: .6; } 100% { transform: scale(3.4); opacity: 0; } }
        @keyframes hw-sweep { from { transform: translateX(-30%); } to { transform: translateX(130%); } }
        .hw-flow { animation: hw-flow 1.6s linear infinite; }
        .hw-ring { transform-box: fill-box; transform-origin: center; animation: hw-ring 3.2s ease-out infinite; }
        .hw-bar > i { display:block; height:100%; width:100%; transform-origin:left; }
        @keyframes hw-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @media (prefers-reduced-motion: reduce) { .hw-flow, .hw-ring { animation: none !important; } }
      `}</style>

      {/* Scène : carte à plat, pleine largeur, fondue dans le fond */}
      <div ref={stage} onPointerMove={onMove} className="relative mx-auto w-full max-w-[1500px] overflow-hidden" style={{ ["--mx" as string]: "52%", ["--my" as string]: "60%" }}>
        <div className="relative left-1/2 w-[170%] -translate-x-1/2 sm:left-0 sm:w-full sm:translate-x-0" style={{ aspectRatio: `${VB.w} / ${VB.h}`, WebkitMaskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent), linear-gradient(180deg,transparent,#000 8%,#000 88%,transparent)", WebkitMaskComposite: "source-in", maskImage: "linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent), linear-gradient(180deg,transparent,#000 8%,#000 88%,transparent)", maskComposite: "intersect" }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(circle 260px at var(--mx) var(--my), rgba(8,114,200,.10), transparent 70%)" }} aria-hidden />
          <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <radialGradient id="hw-dots" gradientUnits="userSpaceOnUse" cx={HUB[0]} cy={HUB[1]} r="480">
                <stop offset="0" stopColor="#0872C8" stopOpacity="1" />
                <stop offset=".5" stopColor="#4DA8E8" stopOpacity=".6" />
                <stop offset="1" stopColor="#A9CDEF" stopOpacity=".6" />
              </radialGradient>
            </defs>
            <path d={WORLD_DOTS} fill="none" stroke="url(#hw-dots)" strokeWidth="3" strokeLinecap="round" />
            {NODES.map((n, i) => {
              const on = cur === i;
              const d = arc(CITIES[n.city]);
              return (
                <g key={n.id} style={{ transition: "opacity .3s" }} opacity={on ? 1 : 0.38}>
                  <path d={d} fill="none" stroke={on ? n.tone : "#0872C8"} strokeWidth={on ? 2.2 : 1.1} strokeOpacity={on ? 1 : 0.55} />
                  {on && <path d={d} fill="none" stroke={n.tone} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2 12" className={still ? "" : "hw-flow"} />}
                  {on && !still && (
                    <circle r="3.8" fill={n.tone}><animateMotion dur="2.6s" repeatCount="indefinite" path={d} /></circle>
                  )}
                  <circle cx={CITIES[n.city][0]} cy={CITIES[n.city][1]} r={on ? 5.5 : 3.6} fill={on ? n.tone : "#fff"} stroke={on ? "#fff" : n.tone} strokeWidth="2" />
                </g>
              );
            })}
            {QUIET.map((c) => <circle key={c} cx={CITIES[c][0]} cy={CITIES[c][1]} r="2.2" fill="#0872C8" opacity=".45" />)}
            {!still && [0, 1.05, 2.1].map((delay) => <circle key={delay} cx={HUB[0]} cy={HUB[1]} r="10" fill="none" stroke="#0872C8" strokeWidth="1.5" className="hw-ring" style={{ animationDelay: `${delay}s` }} />)}
            <circle cx={HUB[0]} cy={HUB[1]} r="9" fill="#0872C8" stroke="#fff" strokeWidth="2" />
            <circle cx={HUB[0]} cy={HUB[1]} r="3.4" fill="#fff" />
          </svg>

          {NODES.map((n, i) => {
            const on = cur === i;
            return (
              <div key={n.id} style={pct(CITIES[n.city])} className={`absolute z-10 -translate-y-1/2 ${n.anchor === "left" ? "-translate-x-[calc(100%-1.1rem)]" : "-translate-x-1/2"}`}>
                <Link to={n.to} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} aria-label={label(n)}
                  style={on ? { background: n.tone, borderColor: n.tone } : undefined}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border py-1 pl-1 pr-1 text-[11px] font-bold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600 sm:py-1.5 sm:pl-1.5 sm:pr-3 sm:text-[13px] ${on ? "scale-110 text-white" : "border-trait bg-white text-encre-900 shadow-n1 hover:border-azur-600"}`}>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-white sm:h-7 sm:w-7" style={{ background: on ? "rgba(255,255,255,.22)" : n.tone }}><i className={`${n.icon} text-[13px] sm:text-[15px]`} aria-hidden /></span>
                  <span className="hidden sm:inline">{label(n)}</span>
                </Link>
              </div>
            );
          })}

          <div style={pct(HUB)} className="absolute z-20 -translate-x-1/2 translate-y-5 sm:translate-y-6">
            <div className="flex items-center gap-2 rounded-xl border border-azur-100 bg-white/95 shadow-n2 px-2.5 py-1.5 sm:px-3.5 sm:py-2">
              <img src={LOGO} alt="" className="h-6 w-6 rounded object-cover sm:h-8 sm:w-8" />
              <div className="leading-tight"><p className="font-manrope text-[11px] font-extrabold text-encre-900 sm:text-sm">SCHEMACKOZO</p><p className="font-mono text-[9px] uppercase tracking-wider text-azur-700 sm:text-[10px]">Yaoundé · Cameroun</p></div>
            </div>
          </div>
          {/* Habillage HUD */}
          <div className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden>
            <span className="absolute left-[7%] top-[8%] font-mono text-[10px] uppercase tracking-[0.16em] text-azur-700">LAT 3.8480° N · LON 11.5021° E</span>
            <span className="absolute right-[7%] top-[8%] font-mono text-[10px] uppercase tracking-[0.16em] text-azur-700">{clock} · WAT UTC+1</span>
            {!still && <span className="absolute inset-y-[6%] left-0 w-24 bg-gradient-to-r from-transparent via-azur-600/10 to-transparent" style={{ animation: "hw-sweep 9s linear infinite" }} />}
          </div>
        </div>
      </div>

      {/* Rail interactif : sélection d'une expertise */}
      <div className="mx-auto w-full max-w-[1200px] px-4 pb-2 sm:px-8">
        <div role="tablist" aria-label={lang === "fr" ? "Expertises" : "Expertise"} className="flex gap-1 overflow-x-auto border-b border-trait [scrollbar-width:none]">
          {NODES.map((n, i) => {
            const on = cur === i;
            return (
              <button key={n.id} role="tab" aria-selected={on} onClick={() => pick(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                className={`group relative flex shrink-0 items-center gap-2 px-3.5 py-3 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600 ${on ? "text-encre-900" : "text-encre-500 hover:text-encre-900"}`}>
                <i className={`${n.icon} text-base`} style={{ color: on ? n.tone : undefined }} aria-hidden />
                {label(n)}
                <span className="hw-bar absolute inset-x-0 -bottom-px h-0.5 overflow-hidden bg-transparent">
                  {on && <i style={{ background: n.tone, animation: !still && !paused && hover === null ? "hw-fill 3.8s linear" : undefined }} />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4" aria-live="polite">
          <p className="max-w-2xl text-[15px] leading-relaxed text-encre-700"><span className="font-semibold text-encre-900">{label(node)}</span> — {lang === "fr" ? node.dfr : node.den}</p>
          <Link to={node.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-azur-700 hover:underline">{lang === "fr" ? "En savoir plus" : "Learn more"} <i className="ri-arrow-right-line" aria-hidden /></Link>
        </div>
      </div>
    </div>
  );
}
