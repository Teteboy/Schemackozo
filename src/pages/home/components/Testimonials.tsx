const testimonials = [
  {
    avatar: "https://i.pravatar.cc/64?u=james-foster",
    name: "James Foster",
    role: "CTO, TradeCore Inc.",
    quote:
      "Schemackozo delivered our algorithmic trading platform on time and to spec. The team's depth in both fintech and engineering is rare — production-grade code, zero surprises.",
  },
  {
    avatar: "https://i.pravatar.cc/64?u=sarah-okonkwo",
    name: "Sarah Okonkwo",
    role: "Founder, NexaCloud",
    quote:
      "From MVP to 10,000 users in 6 months. Their SaaS engineering expertise and responsive support made all the difference. I wouldn't build with anyone else.",
  },
];

const StarRating = () => (
  <div className="flex items-center gap-0.5 mb-4">
    {[...Array(5)].map((_, i) => (
      <i key={i} className="ri-star-fill text-electric-blue text-sm" />
    ))}
  </div>
);

export default function Testimonials() {
  return (
    <section className="bg-deep-black py-28 px-4 md:px-12 lg:px-20 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(27,110,243,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-electric-blue text-xs font-semibold uppercase tracking-[0.2em] mb-5 px-3 py-1.5 border border-electric-blue/25 rounded-full bg-electric-blue/5">
            What Our Clients Say
          </span>
          <h2
            className="font-black text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.9rem, 3.5vw, 3rem)" }}
          >
            Trusted by builders and founders worldwide.
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="rounded-[14px] p-8 transition-all duration-250"
              style={{
                background: "var(--color-bg-card)",
                border: "1px solid rgba(0, 229, 255, 0.12)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = "0 0 24px rgba(0,229,255,0.12)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,229,255,0.25)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,229,255,0.12)";
              }}
            >
              <StarRating />
              <p className="text-silver text-base leading-relaxed italic mb-6">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-11 h-11 rounded-full object-cover flex-shrink-0"
                  style={{ border: "2px solid rgba(0,229,255,0.35)" }}
                />
                <div>
                  <p className="text-white font-bold text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {t.name}
                  </p>
                  <p className="text-silver-dim text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
