import { useMemo } from "react";
import { useSite } from "./lang";
import { IMPACT_LABELS, LEVELS, PROB_LABELS, levelOf, type RiskItem } from "./types";

export function LevelBadge({ score, big }: { score: number; big?: boolean }) {
  const { lang } = useSite();
  const l = LEVELS[levelOf(score) - 1];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${big ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"}`}
      style={{ background: l.soft, color: l.color }}
    >
      <i className={l.icon} aria-hidden />
      {lang === "fr" ? l.fr : l.en}
      <span className="font-mono opacity-80">{score}</span>
    </span>
  );
}

export function LevelLegend() {
  const { lang } = useSite();
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-encre-700" aria-label={lang === "fr" ? "Légende des niveaux" : "Level legend"}>
      {LEVELS.map((l) => (
        <li key={l.n} className="inline-flex items-center gap-1.5">
          <i className={l.icon} style={{ color: l.color }} aria-hidden />
          {lang === "fr" ? l.fr : l.en}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  risks: RiskItem[];
  mode?: "initial" | "residuel";
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  compact?: boolean;
  dim?: (r: RiskItem) => boolean;
}

/** Matrice 5 x 5 : probabilité en vertical, impact en horizontal. */
export default function RiskMatrix({ risks, mode = "initial", selectedId, onSelect, compact, dim }: Props) {
  const { tr } = useSite();

  const cells = useMemo(() => {
    const map = new Map<string, RiskItem[]>();
    risks.forEach((r) => {
      const p = mode === "initial" ? r.probability : r.residualProbability;
      const i = mode === "initial" ? r.impact : r.residualImpact;
      const k = `${p}-${i}`;
      map.set(k, [...(map.get(k) ?? []), r]);
    });
    return map;
  }, [risks, mode]);

  return (
    <div className="w-full">
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <div className="flex items-center justify-center">
          <span className="[writing-mode:vertical-rl] rotate-180 font-mono text-[11px] uppercase tracking-widest text-encre-500">{tr({ fr: "Probabilité", en: "Probability" })}</span>
        </div>
        <div>
          <div role="grid" aria-label={tr({ fr: "Matrice des risques", en: "Risk matrix" })} className="grid grid-cols-[auto_repeat(5,1fr)] gap-1">
            {[5, 4, 3, 2, 1].map((p) => (
              <div key={p} role="row" className="contents">
                <div className={`flex items-center justify-end pr-2 text-right text-[11px] text-encre-500 ${compact ? "hidden sm:flex" : ""}`}>
                  <span className="hidden sm:inline">{tr(PROB_LABELS[p - 1])}</span>
                  <span className="sm:hidden font-mono">{p}</span>
                </div>
                {[1, 2, 3, 4, 5].map((i) => {
                  const score = p * i;
                  const lvl = LEVELS[levelOf(score) - 1];
                  const here = cells.get(`${p}-${i}`) ?? [];
                  return (
                    <div
                      key={i}
                      role="gridcell"
                      className={`relative flex items-center justify-center rounded-md ${compact ? "aspect-square" : "aspect-square min-h-[52px]"}`}
                      style={{ background: lvl.soft }}
                      aria-label={`${tr(PROB_LABELS[p - 1])} × ${tr(IMPACT_LABELS[i - 1])} = ${score}`}
                    >
                      <span className="absolute left-1.5 top-1 font-mono text-[10px] opacity-40" style={{ color: lvl.color }}>{score}</span>
                      <div className="flex flex-wrap items-center justify-center gap-0.5 p-0.5 sm:gap-1 sm:p-1">
                        {here.map((r) => {
                          const sel = r.id === selectedId;
                          const dimmed = dim?.(r);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => onSelect?.(r.id)}
                              aria-label={`${r.id} ${tr(r.title)}`}
                              aria-pressed={sel}
                              title={`${r.id} · ${tr(r.title)}`}
                              className={`flex items-center justify-center rounded-full border-2 border-white font-mono font-bold text-white shadow-n2 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azur-700 ${compact ? "h-6 w-6 text-[10px]" : "h-5 w-5 text-[9px] sm:h-8 sm:w-8 sm:text-[11px]"} ${sel ? "scale-125 ring-2 ring-encre-900" : ""} ${dimmed ? "opacity-25" : ""}`}
                              style={{ background: lvl.color }}
                            >
                              {Number(r.id.slice(2))}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            <div />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="pt-1 text-center text-[11px] text-encre-500">
                <span className="hidden sm:inline">{tr(IMPACT_LABELS[i - 1])}</span>
                <span className="sm:hidden font-mono">{i}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-center font-mono text-[11px] uppercase tracking-widest text-encre-500">{tr({ fr: "Impact", en: "Impact" })}</p>
        </div>
      </div>
    </div>
  );
}
