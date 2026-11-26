import { Link } from "react-router-dom";

const avatars = [
  "https://i.pravatar.cc/40?u=user1",
  "https://i.pravatar.cc/40?u=user2",
  "https://i.pravatar.cc/40?u=user3",
  "https://i.pravatar.cc/40?u=user4",
];

export default function FeatureHighlight() {
  return (
    <section className="bg-deep-black py-28 px-4 md:px-12 lg:px-20 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Faint geodesic sphere bg */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[480px] h-[480px] text-electric-blue opacity-[0.04] pointer-events-none"
      >
        <circle cx="200" cy="200" r="192" stroke="currentColor" strokeWidth="0.8" />
        <ellipse cx="200" cy="200" rx="192" ry="64" stroke="currentColor" strokeWidth="0.6" />
        <ellipse cx="200" cy="200" rx="64" ry="192" stroke="currentColor" strokeWidth="0.6" />
        <line x1="8" y1="200" x2="392" y2="200" stroke="currentColor" strokeWidth="0.5" />
        <line x1="200" y1="8" x2="200" y2="392" stroke="currentColor" strokeWidth="0.5" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* ── Left — Device Frame ── */}
        <div className="relative">
          {/* Browser mockup frame */}
          <div
            className="relative rounded-2xl overflow-hidden"
            style={{
              background: "var(--color-bg-card)",
              border: "1px solid rgba(0,229,255,0.15)",
              boxShadow: "0 0 40px rgba(0,229,255,0.10), 0 24px 60px rgba(0,0,0,0.5)",
            }}
          >
            {/* Browser header bar */}
            <div
              className="flex items-center gap-2 px-4 py-3 border-b"
              style={{ background: "var(--color-bg-elevated)", borderColor: "rgba(0,229,255,0.10)" }}
            >
              <span className="w-3 h-3 rounded-full bg-cyber-red/70" />
              <span className="w-3 h-3 rounded-full bg-cyber-orange/70" />
              <span className="w-3 h-3 rounded-full bg-cyber-green/70" />
              <div
                className="ml-3 flex-1 h-5 rounded-full text-xs text-silver-dim flex items-center px-3"
                style={{ background: "var(--color-bg-primary)", maxWidth: "200px" }}
              >
                <i className="ri-lock-line text-electric-blue mr-1.5 text-xs" />
                <span className="text-xs truncate">app.schemackozo.com</span>
              </div>
              {/* "Latest" badge */}
              <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-electric-blue/15 text-electric-blue border border-electric-blue/25 font-medium whitespace-nowrap">
                Latest
              </span>
            </div>

            {/* Mock dashboard content */}
            <div className="p-5 space-y-4">
              {/* Top stat row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Secured", value: "$4.2B", color: "text-electric-blue" },
                  { label: "Uptime", value: "99.99%", color: "text-cyber-green" },
                  { label: "Threats", value: "0", color: "text-cyber-orange" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl p-3"
                    style={{ background: "var(--color-bg-elevated)", border: "1px solid rgba(0,229,255,0.08)" }}
                  >
                    <p className="text-silver-dim text-xs mb-1">{stat.label}</p>
                    <p className={`font-black text-lg ${stat.color}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Chart placeholder */}
              <div
                className="rounded-xl p-4"
                style={{ background: "var(--color-bg-elevated)", border: "1px solid rgba(0,229,255,0.08)" }}
              >
                <p className="text-silver-dim text-xs mb-3">Monthly Growth</p>
                <div className="flex items-end gap-1.5 h-16">
                  {[40, 60, 45, 80, 65, 90, 75, 95, 85, 100, 88, 110].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${h}%`,
                        background: i === 11
                          ? "linear-gradient(180deg, #00E5FF, #1B6EF3)"
                          : "rgba(0,229,255,0.18)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Activity list */}
              <div className="space-y-2">
                {[
                  { label: "System audit passed", time: "2m ago", dot: "bg-cyber-green" },
                  { label: "WAF rule updated", time: "15m ago", dot: "bg-electric-blue" },
                  { label: "Encryption verified", time: "1h ago", dot: "bg-cyber-orange" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 py-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                      <span className="text-silver text-xs">{item.label}</span>
                    </div>
                    <span className="text-silver-dim text-xs whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Avatar stack — "200+ Users" */}
          <div
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2.5 rounded-full"
            style={{
              background: "var(--color-bg-card)",
              border: "1px solid rgba(0,229,255,0.18)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
            }}
          >
            <div className="flex">
              {avatars.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`User ${i + 1}`}
                  className="w-7 h-7 rounded-full object-cover"
                  style={{
                    border: "2px solid rgba(0,229,255,0.4)",
                    marginLeft: i === 0 ? 0 : "-8px",
                  }}
                />
              ))}
            </div>
            <span className="text-white text-xs font-semibold whitespace-nowrap">
              200+ Active Users
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-glow-pulse" />
          </div>
        </div>

        {/* ── Right — Text ── */}
        <div>
          <span className="inline-block text-electric-blue text-xs font-semibold uppercase tracking-[0.2em] mb-5 px-3 py-1.5 border border-electric-blue/25 rounded-full bg-electric-blue/5">
            Core Niche
          </span>
          <h2
            className="font-black text-white leading-tight mb-6"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.9rem, 3.5vw, 3rem)" }}
          >
            Engineering <span className="text-electric-blue">Fortified</span> Software
          </h2>
          <p className="text-silver text-base leading-relaxed mb-8 max-w-md">
            Our software engineering process is deeply integrated with cyber security best practices. We don't just build features; we build secure, resilient architectures that protect your business from the start.
          </p>

          {/* Feature points */}
          <ul className="space-y-4 mb-10">
            {[
              { icon: "ri-shield-flash-line", text: "Security-first architecture" },
              { icon: "ri-lock-password-line", text: "End-to-end data encryption" },
              { icon: "ri-shield-check-line", text: "Continuous vulnerability scanning" },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0"
                  style={{ background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.15)" }}
                >
                  <i className={`${item.icon} text-electric-blue text-sm`} />
                </div>
                <span className="text-silver text-sm">{item.text}</span>
              </li>
            ))}
          </ul>

          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2.5 bg-electric-blue text-deep-black font-bold px-7 py-3.5 hover:bg-accent-glow hover:shadow-glow-blue transition-all duration-200 whitespace-nowrap cursor-pointer text-sm"
            style={{ borderRadius: "8px" }}
          >
            Learn More
            <i className="ri-arrow-right-line" />
          </Link>
        </div>
      </div>
    </section>
  );
}
