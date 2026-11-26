import { useEffect, useRef, useState } from "react";

interface Stat {
  value: string;
  numericValue: number;
  suffix: string;
  label: string;
}

const stats: Stat[] = [
  { value: "120+", numericValue: 120, suffix: "+", label: "Projects Done" },
  { value: "50+",  numericValue: 50,  suffix: "+", label: "Awards Won" },
  { value: "300+", numericValue: 300, suffix: "+", label: "Happy Clients" },
  { value: "15+",  numericValue: 15,  suffix: "+", label: "Countries" },
];

function StatCounter({ stat }: { stat: Stat }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 2000;
          let startTime: number | null = null;

          const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Cubic ease-out
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * stat.numericValue));
            if (progress < 1) requestAnimationFrame(animate);
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stat.numericValue, hasAnimated]);

  return (
    <div ref={ref} className="flex flex-col items-center text-center py-10 px-6 relative">
      <div
        className="text-5xl lg:text-6xl font-black mb-3 text-glow-cyan"
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          color: "#ffffff",
        }}
      >
        {count}{stat.suffix}
      </div>
      <div className="text-xs uppercase tracking-[0.18em] font-medium" style={{ color: "var(--color-text-muted)" }}>
        {stat.label}
      </div>
    </div>
  );
}

export default function StatsSection() {
  return (
    <section className="relative py-0 px-4 md:px-12 lg:px-20 overflow-hidden" style={{ background: "var(--color-bg-secondary)" }}>
      {/* Top cyan circuit line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-blue/40 to-transparent" />

      {/* Background subtle pattern */}
      <div className="absolute inset-0 cyber-grid opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0" style={{ borderColor: "rgba(0,229,255,0.15)" }}>
          {stats.map((stat) => (
            <StatCounter key={stat.label} stat={stat} />
          ))}
        </div>
      </div>

      {/* Bottom cyan circuit line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-blue/40 to-transparent" />
    </section>
  );
}
