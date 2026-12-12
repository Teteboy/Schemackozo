import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CITIES, WORLD_DOTS } from "./worldDots";
import { useSite } from "./lang";
import { LOGO } from "./content";
import { NODES, QUIET, arc, HUB, type Node } from "./HeroWorld";

/** Scène 3D : la carte du monde posée à plat en perspective, les expertises dressées au-dessus, des cartes d'interface flottantes. */
const VB = { x: 60, y: 80, w: 900, h: 350 };
const pct = (p: readonly [number, number]) => ({ left: `${((p[0] - VB.x) / VB.w) * 100}%`, top: `${((p[1] - VB.y) / VB.h) * 100}%` });
const RX = 46, RZ = -10;

export default function HeroStage() {
  const { lang } = useSite();
  const fr = lang === "fr";
  const stage = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(m.matches);
    const f = () => setStill(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  useEffect(() => {
    const f = () => setClock(new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Douala" }).format(new Date()));
    f(); const t = window.setInterval(f, 1000); return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (still || hover !== null) return;
    const t = window.setInterval(() => setSel((i) => (i + 1) % NODES.length), 3600);
    return () => window.clearInterval(t);
  }, [still, hover]);

  const cur = hover ?? sel;
  const node = NODES[cur];
  const label = (n: Node) => (fr ? n.fr : n.en);

  const move = (e: React.PointerEvent) => {
    if (still) return;
    const el = stage.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${RX + dy * 8}deg`);
    el.style.setProperty("--rz", `${RZ + dx * 12}deg`);
  };
  const reset = () => { const el = stage.current; if (!el) return; el.style.setProperty("--rx", `${RX}deg`); el.style.setProperty("--rz", `${RZ}deg`); };

  return (
    <div ref={stage} onPointerMove={move} onPointerLeave={reset} aria-label={fr ? "Carte du monde reliant nos expertises depuis Yaoundé" : "World map linking our expertise from Yaoundé"}
      className="relative mx-auto h-[320px] w-full max-w-[760px] select-none sm:h-[500px] lg:h-[540px]" style={{ ["--rx" as string]: `${RX}deg`, ["--rz" as string]: `${RZ}deg` }}>
      <style>{`
        @keyframes hs-flow { to { stroke-dashoffset: -28; } }
        @keyframes hs-ring { 0% { transform: scale(.4); opacity: .6; } 100% { transform: scale(3.4); opacity: 0; } }
        @keyframes hs-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes hs-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .hs-flow { animation: hs-flow 1.6s linear infinite; }
        .hs-ring { transform-box: fill-box; transform-origin: center; animation: hs-ring 3.2s ease-out infinite; }
        .hs-float { animation: hs-float 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .hs-flow, .hs-ring, .hs-float { animation: none !important; } }
      `}</style>

      {/* halo */}
      <div className="absolute left-1/2 top-[46%] h-[70%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(8,114,200,.16),transparent)]" aria-hidden />

      {/* Plan de la carte en perspective */}
      <div className="absolute inset-x-[-3%] top-[46%] -translate-y-1/2" style={{ perspective: "1400px", aspectRatio: `${VB.w} / ${VB.h}` }}>
        <div className="relative h-full w-full" style={{ transformStyle: "preserve-3d", transform: "rotateX(var(--rx)) rotateZ(var(--rz))", transition: "transform .25s ease-out" }}>
          <div className="absolute inset-0 rounded-[28px] border border-azur-100 bg-gradient-to-br from-white/90 to-azur-50/70 shadow-[0_40px_80px_-30px_rgba(8,114,200,.35)]" />
          <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(8,114,200,.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(8,114,200,.08)_1px,transparent_1px)] [background-size:34px_34px]" />
          <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <radialGradient id="hs-dots" gradientUnits="userSpaceOnUse" cx={HUB[0]} cy={HUB[1]} r="480">
                <stop offset="0" stopColor="#0872C8" /><stop offset=".5" stopColor="#4DA8E8" stopOpacity=".65" /><stop offset="1" stopColor="#A9CDEF" stopOpacity=".7" />
              </radialGradient>
            </defs>
            <path d={WORLD_DOTS} fill="none" stroke="url(#hs-dots)" strokeWidth="4" strokeLinecap="round" />
            {NODES.map((n, i) => {
              const on = cur === i; const d = arc(CITIES[n.city]);
              return (
                <g key={n.id} opacity={on ? 1 : 0.4} style={{ transition: "opacity .3s" }}>
                  <path d={d} fill="none" stroke={on ? n.tone : "#0872C8"} strokeWidth={on ? 2.4 : 1.1} strokeOpacity={on ? 1 : 0.55} />
                  {on && <path d={d} fill="none" stroke={n.tone} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="2 12" className={still ? "" : "hs-flow"} />}
                  {on && !still && <circle r="4" fill={n.tone}><animateMotion dur="2.4s" repeatCount="indefinite" path={d} /></circle>}
                  <circle cx={CITIES[n.city][0]} cy={CITIES[n.city][1]} r={on ? 5.5 : 3.4} fill={on ? n.tone : "#fff"} stroke={on ? "#fff" : n.tone} strokeWidth="2" />
                </g>
              );
            })}
            {QUIET.map((c) => <circle key={c} cx={CITIES[c][0]} cy={CITIES[c][1]} r="2.2" fill="#0872C8" opacity=".45" />)}
            {!still && [0, 1.05, 2.1].map((dl) => <circle key={dl} cx={HUB[0]} cy={HUB[1]} r="10" fill="none" stroke="#0872C8" strokeWidth="1.6" className="hs-ring" style={{ animationDelay: `${dl}s` }} />)}
            <circle cx={HUB[0]} cy={HUB[1]} r="9" fill="#0872C8" stroke="#fff" strokeWidth="2" /><circle cx={HUB[0]} cy={HUB[1]} r="3.4" fill="#fff" />
          </svg>

          {/* Expertises dressées au-dessus du plan, face à la caméra */}
          {NODES.map((n, i) => {
            const on = cur === i;
            return (
              <div key={n.id} style={{ ...pct(CITIES[n.city]), transformStyle: "preserve-3d" }} className="absolute">
                <Link to={n.to} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} aria-label={label(n)}
                  style={{ transform: "translate(-50%,-100%) rotateZ(calc(var(--rz) * -1)) rotateX(calc(var(--rx) * -1)) translateZ(26px)", transformOrigin: "50% 100%", ...(on ? { background: n.tone, borderColor: n.tone } : {}) }}
                  className={`absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border p-1 text-[12px] font-bold shadow-n2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600 ${on ? "pr-3 text-white" : "border-trait bg-white text-encre-900"}`}>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: on ? "rgba(255,255,255,.24)" : n.tone }}><i className={`${n.icon} text-[13px]`} aria-hidden /></span>
                  {on && <span className="hidden sm:inline">{label(n)}</span>}
                </Link>
              </div>
            );
          })}
          <div style={{ ...pct(HUB), transformStyle: "preserve-3d" }} className="absolute">
            <div style={{ transform: "translate(-50%,10px) rotateZ(calc(var(--rz) * -1)) rotateX(calc(var(--rx) * -1)) translateZ(10px)" }} className="absolute flex items-center gap-2 whitespace-nowrap rounded-xl border border-azur-100 bg-white px-2.5 py-1.5 shadow-n2">
              <img src={LOGO} alt="" className="h-6 w-6 rounded object-cover" />
              <div className="leading-tight"><p className="font-manrope text-[11px] font-extrabold text-encre-900">SCHEMACKOZO</p><p className="font-mono text-[9px] uppercase tracking-wider text-azur-700">Yaoundé · Cameroun</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes d'interface flottantes */}
      <div className="hs-float absolute left-[2%] top-0 hidden w-[210px] rounded-2xl border border-trait bg-white/90 p-3.5 shadow-n3 backdrop-blur sm:block" style={{ animationDelay: ".4s" }}>
        <div className="flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-wider text-azur-700">SCHEMACKOZO OS</span><span className="rounded bg-azur-50 px-1.5 py-0.5 font-mono text-[9px] text-encre-500">{fr ? "aperçu" : "preview"}</span></div>
        {[[fr ? "Projets" : "Projects", 72, "#0872C8"], ["Tickets", 48, "#1F9D6B"], [fr ? "Livrables" : "Deliverables", 86, "#7C5CD6"]].map(([l, v, c]) => (
          <div key={l as string} className="mt-2.5"><div className="flex justify-between text-[11px] font-semibold text-encre-700"><span>{l}</span><span>{v}%</span></div><div className="mt-1 h-1.5 rounded-full bg-brume"><div className="h-full rounded-full" style={{ width: `${v}%`, background: c as string }} /></div></div>
        ))}
      </div>
      <div className="hs-float absolute bottom-[3%] right-[2%] hidden items-center gap-3 rounded-2xl border border-trait bg-white/90 px-3.5 py-3 shadow-n3 backdrop-blur sm:flex" style={{ animationDelay: "1.6s" }}>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E3F6EE] text-[#1F9D6B]"><i className="ri-smartphone-line text-lg" aria-hidden /></span>
        <div className="leading-tight"><p className="text-[12px] font-bold text-encre-900">{fr ? "Paiement Mobile Money reçu" : "Mobile Money payment received"}</p><p className="font-mono text-[10px] text-encre-500">{fr ? "Facture réglée · illustration" : "Invoice paid · illustration"}</p></div>
      </div>

      {/* Détail de l'expertise active */}
      <div className="absolute bottom-0 left-0 w-[min(100%,330px)] rounded-2xl border border-trait bg-white p-4 shadow-n3" aria-live="polite">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ background: node.tone }}><i className={`${node.icon} text-base`} aria-hidden /></span>
          <p className="font-manrope text-[15px] font-extrabold text-encre-900">{label(node)}</p>
          <span className="ml-auto font-mono text-[10px] text-encre-500">{String(cur + 1).padStart(2, "0")}/{String(NODES.length).padStart(2, "0")}</span>
        </div>
        <p className="mt-2 text-[13px] leading-snug text-encre-700">{fr ? node.dfr : node.den}</p>
        <div className="mt-3 flex items-center justify-between">
          <Link to={node.to} className="inline-flex items-center gap-1 text-[13px] font-semibold text-azur-700 hover:underline">{fr ? "En savoir plus" : "Learn more"} <i className="ri-arrow-right-line" aria-hidden /></Link>
          <span className="font-mono text-[10px] text-encre-500">{clock} WAT</span>
        </div>
        <div className="mt-3 h-0.5 overflow-hidden rounded bg-brume"><div key={cur + String(hover)} className="h-full origin-left" style={{ background: node.tone, animation: !still && hover === null ? "hs-fill 3.6s linear" : undefined, transform: still || hover !== null ? "scaleX(1)" : undefined }} /></div>
      </div>
    </div>
  );
}
