import { ReactNode, useEffect, useRef, useState, ButtonHTMLAttributes } from "react";
import { Link } from "react-router-dom";

/* ───────── Boutons ───────── */
type Variant = "primary" | "secondary" | "ghost" | "light";
const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azur-600 disabled:opacity-50 disabled:pointer-events-none";
const sizes = { md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-[15px]", sm: "h-9 px-4 text-sm" };
const variants: Record<Variant, string> = {
  primary: "bg-azur-600 text-white hover:bg-azur-700 active:bg-azur-800 shadow-n1",
  secondary: "bg-white text-encre-900 border border-trait-fort hover:border-azur-600 hover:text-azur-700",
  ghost: "text-azur-700 hover:bg-azur-50",
  light: "bg-white text-encre-900 hover:bg-azur-50",
};

interface BtnProps {
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  variant?: Variant;
  size?: keyof typeof sizes;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

export function Btn({ to, href, target, rel, variant = "primary", size = "md", arrow, children, className = "", ...rest }: BtnProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {arrow && <i className="ri-arrow-right-line text-base transition-transform group-hover:translate-x-0.5" aria-hidden />}
    </>
  );
  if (to) return <Link to={to} className={`group ${cls}`}>{inner}</Link>;
  if (href) return <a href={href} target={target} rel={rel} className={`group ${cls}`}>{inner}</a>;
  return <button className={`group ${cls}`} {...rest}>{inner}</button>;
}

/* ───────── Mise en page ───────── */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-4 sm:px-8 ${className}`}>{children}</div>;
}

export function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] ${light ? "text-ciel" : "text-azur-700"}`}>
      <span className={`h-px w-6 ${light ? "bg-ciel" : "bg-azur-600"}`} aria-hidden />
      {children}
    </span>
  );
}

export function SectionHead({ eyebrow, title, lead, light, center }: { eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; light?: boolean; center?: boolean }) {
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={`mt-3 font-manrope text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-[40px] ${light ? "text-white" : "text-encre-900"}`}>{title}</h2>
      {lead && <p className={`mt-4 text-[17px] leading-relaxed ${light ? "text-slate-300" : "text-encre-700"}`}>{lead}</p>}
    </div>
  );
}

/** Apparition douce au défilement (désactivée si l'utilisateur réduit les animations). */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        // Visible, ou déjà dépassé par un défilement rapide / un saut d'ancre : on l'affiche dans les deux cas.
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
}

/* ───────── Photo réelle ───────── */
export function Photo({ src, small, alt, className = "", ratio = "aspect-[4/3]", caption, priority }: { src: string; small?: string; alt: string; className?: string; ratio?: string; caption?: string; priority?: boolean }) {
  return (
    <figure className={className}>
      <div className={`${ratio} overflow-hidden rounded-2xl bg-brume`}>
        <img
          src={src}
          srcSet={small ? `${small} 720w, ${src} 1600w` : undefined}
          sizes="(min-width:1024px) 600px, 100vw"
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
      {caption && <figcaption className="mt-2 text-xs text-encre-500">{caption}</figcaption>}
    </figure>
  );
}

/* ───────── Accordéon ───────── */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-trait rounded-2xl border border-trait bg-white">
      {items.map((it, i) => (
        <div key={i}>
          <h3>
            <button
              type="button"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-encre-900 hover:text-azur-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azur-600"
            >
              {it.q}
              <i className={`ri-add-line text-xl transition-transform ${open === i ? "rotate-45" : ""}`} aria-hidden />
            </button>
          </h3>
          {open === i && <p className="px-5 pb-5 leading-relaxed text-encre-700">{it.a}</p>}
        </div>
      ))}
    </div>
  );
}

/* ───────── Filet de réseau (séparateur de marque) ───────── */
export function NetworkRule({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-3 w-full text-azur-500/60 ${className}`} viewBox="0 0 600 12" preserveAspectRatio="none" aria-hidden>
      <line x1="0" y1="6" x2="600" y2="6" stroke="currentColor" strokeWidth="1.5" />
      {[60, 180, 300, 420, 540].map((x) => (
        <circle key={x} cx={x} cy="6" r="3.5" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

export function Badge({ children, tone = "azur" }: { children: ReactNode; tone?: "azur" | "nuit" | "vert" }) {
  const tones = { azur: "bg-azur-100 text-azur-800", nuit: "bg-nuit-900 text-white", vert: "bg-emerald-100 text-emerald-800" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${tones[tone]}`}>{children}</span>;
}
