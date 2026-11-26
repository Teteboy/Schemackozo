const brands = [
  { name: "AWS", icon: "ri-cloud-line" },
  { name: "Stripe", icon: "ri-bank-card-line" },
  { name: "GitHub", icon: "ri-github-line" },
  { name: "Vercel", icon: "ri-triangle-line" },
  { name: "OpenAI", icon: "ri-brain-line" },
  { name: "Supabase", icon: "ri-database-2-line" },
  // duplicate for seamless scroll
  { name: "AWS", icon: "ri-cloud-line" },
  { name: "Stripe", icon: "ri-bank-card-line" },
  { name: "GitHub", icon: "ri-github-line" },
  { name: "Vercel", icon: "ri-triangle-line" },
  { name: "OpenAI", icon: "ri-brain-line" },
  { name: "Supabase", icon: "ri-database-2-line" },
];

export default function TrustedBy() {
  return (
    <section
      className="relative py-12 overflow-hidden"
      style={{ background: "#000000" }}
    >
      {/* Top border */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "rgba(0,229,255,0.10)" }} />

      <p className="text-center text-xs uppercase tracking-[0.2em] font-medium mb-8" style={{ color: "var(--color-text-muted)" }}>
        Trusted Technologies &amp; Partners
      </p>

      {/* Scrolling strip */}
      <div className="relative overflow-hidden">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none" style={{ background: "linear-gradient(to right, #000000, transparent)" }} />
        <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none" style={{ background: "linear-gradient(to left, #000000, transparent)" }} />

        <div className="flex animate-marquee whitespace-nowrap">
          {brands.map((brand, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-3 mx-12 group cursor-default"
            >
              <i
                className={`${brand.icon} text-2xl transition-colors duration-200 group-hover:text-white`}
                style={{ color: "rgba(255,255,255,0.35)" }}
              />
              <span
                className="font-black text-base uppercase tracking-[0.1em] transition-colors duration-200 group-hover:text-white"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  color: "rgba(255,255,255,0.35)",
                }}
              >
                {brand.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: "rgba(0,229,255,0.10)" }} />
    </section>
  );
}
