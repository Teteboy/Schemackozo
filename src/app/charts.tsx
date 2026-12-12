import { useId } from "react";

const C = ["#0872C8", "#38BDF8", "#1F9D6B", "#A67C00", "#7C5CD6", "#D7263D", "#5B6B82"];
export const chartColor = (i: number) => C[i % C.length];

interface Pt { label: string; value: number }

export function BarChart({ data, height = 220, format, color = C[0] }: { data: Pt[]; height?: number; format?: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = Math.max(320, data.length * 56), H = height, pad = { t: 12, r: 8, b: 28, l: 8 };
  const bw = (W - pad.l - pad.r) / Math.max(1, data.length);
  return (
    <div className="overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: Math.min(W, 520), height }} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={pad.l} x2={W - pad.r} y1={pad.t + (H - pad.t - pad.b) * (1 - g)} y2={pad.t + (H - pad.t - pad.b) * (1 - g)} stroke="#E3E8EF" />)}
      {data.map((d, i) => {
        const h = ((H - pad.t - pad.b) * d.value) / max;
        const x = pad.l + i * bw + bw * 0.2;
        return <g key={d.label}><rect x={x} y={H - pad.b - h} width={bw * 0.6} height={Math.max(h, d.value ? 2 : 0)} rx="4" fill={color}><title>{`${d.label}: ${format ? format(d.value) : d.value}`}</title></rect>
          <text x={x + bw * 0.3} y={H - 10} textAnchor="middle" fontSize="11" fill="#5B6B82">{d.label}</text></g>;
      })}
    </svg></div>
  );
}

export function LineChart({ series, labels, height = 220, format }: { series: { name: string; values: number[]; color?: string }[]; labels: string[]; height?: number; format?: (n: number) => string }) {
  const id = useId();
  const W = 640, H = height, pad = { t: 14, r: 12, b: 28, l: 12 };
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const n = Math.max(2, labels.length);
  const x = (i: number) => pad.l + ((W - pad.l - pad.r) * i) / (n - 1);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} role="img" aria-label={series.map((s) => s.name).join(", ")}>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={pad.l} x2={W - pad.r} y1={pad.t + (H - pad.t - pad.b) * g} y2={pad.t + (H - pad.t - pad.b) * g} stroke="#E3E8EF" />)}
        {series.map((s, si) => {
          const col = s.color ?? C[si];
          const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          return <g key={s.name}>
            {si === 0 && <><defs><linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".18" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
              <polygon points={`${x(0)},${H - pad.b} ${pts} ${x(s.values.length - 1)},${H - pad.b}`} fill={`url(#${id}g)`} /></>}
            <polyline points={pts} fill="none" stroke={col} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#fff" stroke={col} strokeWidth="2"><title>{`${s.name} · ${labels[i]}: ${format ? format(v) : v}`}</title></circle>)}
          </g>;
        })}
        {labels.map((l, i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5B6B82">{l}</text>)}
      </svg>
      {series.length > 1 && <ul className="mt-2 flex flex-wrap gap-4 text-xs text-encre-700">{series.map((s, i) => <li key={s.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color ?? C[i] }} />{s.name}</li>)}</ul>}
    </div>
  );
}

export function Donut({ data, size = 160, center }: { data: Pt[]; size?: number; center?: { value: string; label: string } }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = 54, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#EEF2F7" strokeWidth="16" />
        {total > 0 && data.map((d, i) => {
          const len = (d.value / total) * c;
          const el = <circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={C[i % C.length]} strokeWidth="16" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)"><title>{`${d.label}: ${d.value}`}</title></circle>;
          acc += len;
          return el;
        })}
        {center && <><text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0B1F3A">{center.value}</text><text x="70" y="86" textAnchor="middle" fontSize="10" fill="#5B6B82">{center.label}</text></>}
      </svg>
      <ul className="space-y-1.5 text-sm">{data.map((d, i) => <li key={d.label} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: C[i % C.length] }} /><span className="text-encre-700">{d.label}</span><span className="font-semibold text-encre-900">{d.value}</span></li>)}</ul>
    </div>
  );
}

export function HBars({ data, format, color = C[0] }: { data: Pt[]; format?: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return <ul className="space-y-3">{data.map((d) => <li key={d.label}><div className="flex justify-between text-sm"><span className="text-encre-700">{d.label}</span><span className="font-semibold text-encre-900">{format ? format(d.value) : d.value}</span></div><div className="mt-1 h-2 rounded-full bg-azur-50"><div className="h-2 rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: color }} /></div></li>)}</ul>;
}

export function Sparkline({ values, color = C[0], height = 36 }: { values: number[]; color?: string; height?: number }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values), min = Math.min(0, ...values), W = 120;
  const pts = values.map((v, i) => `${(W * i) / (values.length - 1)},${height - 3 - ((height - 6) * (v - min)) / (max - min || 1)}`).join(" ");
  return <svg viewBox={`0 0 ${W} ${height}`} className="w-full" style={{ height }} aria-hidden><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
