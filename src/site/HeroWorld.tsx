import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CITIES, WORLD_DOTS } from "./worldDots";
import { useSite } from "./lang";
import { LOGO } from "./content";

/** Carte du monde pointillée : Yaoundé au centre, nos expertises reliées au reste du monde. */
const VB = { x: 110, y: 92, w: 850, h: 312 };
const HUB = CITIES.yaounde;

type Node = { anchor?: "left"; id: string; city: keyof typeof CITIES; icon: string; fr: string; en: string; to: string; tone: string };
const NODES: Node[] = [
  { id: "saas", city: "paris", icon: "ri-cloud-line", fr: "SaaS", en: "SaaS", to: "/services", tone: "#0872C8" },
  { id: "fintech", city: "newyork", icon: "ri-bank-card-line", fr: "Fintech", en: "Fintech", to: "/solutions", tone: "#1F9D6B" },
  { id: "ia", city: "sanfran", icon: "ri-sparkling-2-line", fr: "IA appliquée", en: "Applied AI", to: "/services", tone: "#7C5CD6" },
  { id: "tools", city: "saopaulo", icon: "ri-tools-line", fr: "Outils métier", en: "Business tools", to: "/solutions", tone: "#C4570A" },
  { id: "secu", city: "dubai", icon: "ri-shield-keyhole-line", fr: "Cybersécurité", en: "Cybersecurity", to: "/cartographie", tone: "#D7263D" },
  { id: "mobile", city: "singapore", icon: "ri-smartphone-line", fr: "Applications mobiles", en: "Mobile apps", to: "/services", tone: "#0872C8" },
  { anchor: "left", id: "solutions", city: "tokyo", icon: "ri-puzzle-2-line", fr: "Solutions sur mesure", en: "Custom solutions", to: "/solutions", tone: "#1F9D6B" },
  { anchor: "left", id: "cloud", city: "sydney", icon: "ri-server-line", fr: "Cloud et DevOps", en: "Cloud and DevOps", to: "/services", tone: "#7C5CD6" },
];
const QUIET = ["lagos", "nairobi", "capetown", "london", "mumbai"] as const;

const arc = (to: readonly [number, number]) => {
  const [x1, y1] = HUB, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  return `M${x1} ${y1} Q${mx} ${my - dist * 0.32} ${x2} ${y2}`;
};
const pct = (p: readonly [number, number]) => ({ left: `${((p[0] - VB.x) / VB.w) * 100}%`, top: `${((p[1] - VB.y) / VB.h) * 100}%` });

export default function HeroWorld() {
  const { lang } = useSite();
  const [still, setStill] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(m.matches);
    const f = () => setStill(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const label = (n: Node) => (lang === "fr" ? n.fr : n.en);

  return (
    <figure className="relative overflow-hidden rounded-[28px] border border-trait bg-white shadow-n3" aria-label={lang === "fr" ? "Carte du monde reliant nos expertises depuis Yaoundé" : "World map linking our expertise from Yaoundé"}>
      <style>{`
        @keyframes hw-flow { to { stroke-dashoffset: -28; } }
        @keyframes hw-ring { 0% { transform: scale(.4); opacity: .55; } 100% { transform: scale(3.2); opacity: 0; } }
        @keyframes hw-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .hw-flow { animation: hw-flow 1.6s linear infinite; }
        .hw-ring { transform-box: fill-box; transform-origin: center; animation: hw-ring 3.2s ease-out infinite; }
        .hw-chip { animation: hw-float 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .hw-flow, .hw-ring, .hw-chip { animation: none !important; } }
      `}</style>
      <div className="relative" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_52%_62%,#E3F1FC_0%,#F4F9FE_45%,#FFFFFF_80%)]" aria-hidden />
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full" role="img" aria-hidden>
          <defs>
            <radialGradient id="hw-dots" gradientUnits="userSpaceOnUse" cx={HUB[0]} cy={HUB[1]} r="520">
              <stop offset="0" stopColor="#0872C8" stopOpacity="1" />
              <stop offset=".45" stopColor="#38A2E8" stopOpacity=".65" />
              <stop offset="1" stopColor="#9CC9EE" stopOpacity=".55" />
            </radialGradient>
            <linearGradient id="hw-arc" x1="0" x2="1"><stop offset="0" stopColor="#0872C8" /><stop offset="1" stopColor="#38BDF8" /></linearGradient>
          </defs>
          <path d={WORLD_DOTS} fill="none" stroke="url(#hw-dots)" strokeWidth="3.4" strokeLinecap="round" />
          {NODES.map((n) => {
            const on = active === n.id;
            const d = arc(CITIES[n.city]);
            return (
              <g key={n.id}>
                <path d={d} fill="none" stroke={on ? n.tone : "url(#hw-arc)"} strokeWidth={on ? 2.4 : 1.4} strokeOpacity={on ? 1 : 0.55} />
                <path d={d} fill="none" stroke={n.tone} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 12" className={still ? "" : "hw-flow"} />
                {!still && (
                  <circle r="3.4" fill={n.tone}>
                    <animateMotion dur={`${5 + (n.id.length % 4)}s`} repeatCount="indefinite" path={d} />
                  </circle>
                )}
                <circle cx={CITIES[n.city][0]} cy={CITIES[n.city][1]} r="4.5" fill="#fff" stroke={n.tone} strokeWidth="2.2" />
              </g>
            );
          })}
          {QUIET.map((c) => <circle key={c} cx={CITIES[c][0]} cy={CITIES[c][1]} r="2.6" fill="#0872C8" opacity=".55" />)}
          <g>
            {!still && [0, 1.05, 2.1].map((delay) => <circle key={delay} cx={HUB[0]} cy={HUB[1]} r="10" fill="none" stroke="#0872C8" strokeWidth="1.6" className="hw-ring" style={{ animationDelay: `${delay}s` }} />)}
            <circle cx={HUB[0]} cy={HUB[1]} r="9" fill="#0872C8" />
            <circle cx={HUB[0]} cy={HUB[1]} r="3.6" fill="#fff" />
          </g>
        </svg>

        {/* Puces cliquables */}
        {NODES.map((n, i) => (
          <div key={n.id} style={pct(CITIES[n.city])} className={`absolute z-10 -translate-y-1/2 ${n.anchor === "left" ? "-translate-x-[calc(100%-1.1rem)]" : "-translate-x-1/2"}`}>
            <Link to={n.to} onMouseEnter={() => setActive(n.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(n.id)} onBlur={() => setActive(null)}
              style={{ animationDelay: `${i * 0.45}s` }} aria-label={label(n)}
              className="hw-chip flex items-center gap-1.5 whitespace-nowrap rounded-full border border-trait bg-white py-1 pl-1 pr-1 text-[11px] font-bold text-encre-900 shadow-n2 transition-shadow hover:shadow-n3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600 sm:py-1.5 sm:pl-1.5 sm:pr-3 sm:text-[13px]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full text-white sm:h-7 sm:w-7" style={{ background: n.tone }}><i className={`${n.icon} text-[13px] sm:text-[15px]`} aria-hidden /></span>
              <span className="hidden sm:inline">{label(n)}</span>
            </Link>
          </div>
        ))}

        {/* Plaque centrale */}
        <div style={pct(HUB)} className="absolute z-20 -translate-x-1/2 translate-y-5 sm:translate-y-6">
          <div className="flex items-center gap-2 rounded-2xl border border-azur-100 bg-white/95 px-2.5 py-1.5 shadow-n3 backdrop-blur sm:px-3.5 sm:py-2">
            <img src={LOGO} alt="" className="h-6 w-6 rounded object-cover sm:h-8 sm:w-8" />
            <div className="leading-tight"><p className="font-manrope text-[11px] font-extrabold text-encre-900 sm:text-sm">SCHEMACKOZO</p><p className="font-mono text-[9px] uppercase tracking-wider text-azur-700 sm:text-[10px]">Yaoundé · Cameroun</p></div>
          </div>
        </div>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-trait bg-brume px-5 py-3 text-sm text-encre-700">
        <span className="inline-flex items-center gap-2 font-semibold text-encre-900"><i className="ri-map-pin-2-fill text-azur-600" aria-hidden />{lang === "fr" ? "Nos expertises, reliées depuis Yaoundé" : "Our expertise, connected from Yaoundé"}</span>
        <span className="flex flex-wrap gap-1.5 sm:hidden" aria-hidden>{NODES.map((n) => <span key={n.id} className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-encre-700">{label(n)}</span>)}</span>
        <Link to="/services" className="hidden items-center gap-1 font-semibold text-azur-700 hover:underline sm:inline-flex">{lang === "fr" ? "Explorer les services" : "Explore services"} <i className="ri-arrow-right-line" aria-hidden /></Link>
      </figcaption>
    </figure>
  );
}
