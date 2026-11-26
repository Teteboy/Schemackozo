import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    badge: "100% Free Forever",
    price: "$0",
    period: "",
    description: "Everything you need to get started — no credit card required.",
    features: [
      "Basic SaaS consultation",
      "1 project review",
      "Email support",
      "Community access",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Growth",
    badge: "Most Popular",
    price: "$25",
    period: "/mo",
    description: "For full-featured SaaS products and fast-growing teams.",
    features: [
      "Full-stack SaaS development",
      "Unlimited revisions",
      "Priority support",
      "CI/CD pipeline",
      "Fintech modules",
    ],
    cta: "Try Free 14 Days",
    highlighted: true,
  },
  {
    name: "Enterprise",
    badge: null,
    price: "$99",
    period: "/mo",
    description: "For complex systems requiring dedicated engineering teams.",
    features: [
      "Custom SaaS engineering",
      "Dedicated team",
      "Fintech + AI modules",
      "SLA guarantees",
      "White-label options",
    ],
    cta: "Try Free 14 Days",
    highlighted: false,
  },
];

export default function PricingPreview() {
  return (
    <section
      className="py-28 px-4 md:px-12 lg:px-20 relative overflow-hidden"
      style={{ background: "var(--color-bg-secondary)" }}
    >
      {/* Top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-blue/25 to-transparent" />

      {/* Background pattern */}
      <div className="absolute inset-0 dot-pattern opacity-25" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-electric-blue text-xs font-semibold uppercase tracking-[0.2em] mb-5 px-3 py-1.5 border border-electric-blue/25 rounded-full bg-electric-blue/5">
            Our Pricing
          </span>
          <h2
            className="font-black text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.9rem, 3.5vw, 3rem)" }}
          >
            Transparent engineering packages{" "}
            <span className="text-electric-blue">for every stage.</span>
          </h2>
          <p className="text-silver text-base max-w-lg mx-auto leading-relaxed">
            No hourly billing, no scope creep, no hidden fees — clear deliverables at every tier.
          </p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="relative rounded-[14px] p-8 transition-all duration-300"
              style={
                plan.highlighted
                  ? {
                      background: "linear-gradient(135deg, #0A2A6E, #1B6EF3)",
                      border: "2px solid #00E5FF",
                      boxShadow: "0 0 40px rgba(0,229,255,0.25)",
                      transform: "scale(1.03)",
                    }
                  : {
                      background: "var(--color-bg-card)",
                      border: "1px solid rgba(0,229,255,0.12)",
                    }
              }
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span
                    className={`text-xs font-black px-4 py-1.5 rounded-full whitespace-nowrap tracking-wide ${
                      plan.highlighted
                        ? "bg-electric-blue text-deep-black"
                        : "bg-electric-blue/15 text-electric-blue border border-electric-blue/30"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="mb-6 mt-2">
                <h3
                  className="font-black text-xl mb-1"
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    color: plan.highlighted ? "#ffffff" : "var(--color-text-primary)",
                  }}
                >
                  {plan.name}
                </h3>
                <p
                  className="text-sm mb-5"
                  style={{ color: plan.highlighted ? "rgba(255,255,255,0.75)" : "var(--color-text-muted)" }}
                >
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  <span
                    className="text-5xl font-black"
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      color: plan.highlighted ? "#ffffff" : "#00E5FF",
                    }}
                  >
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span style={{ color: plan.highlighted ? "rgba(255,255,255,0.6)" : "var(--color-text-muted)" }} className="text-sm">
                      {plan.period}
                    </span>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <div
                      className="w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0"
                      style={
                        plan.highlighted
                          ? { background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)" }
                          : { background: "rgba(0,229,255,0.10)", border: "1px solid rgba(0,229,255,0.20)" }
                      }
                    >
                      <i
                        className="ri-check-line text-xs"
                        style={{ color: plan.highlighted ? "#ffffff" : "#00E5FF" }}
                      />
                    </div>
                    <span style={{ color: plan.highlighted ? "rgba(255,255,255,0.85)" : "var(--color-text-secondary)" }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/pricing"
                className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 whitespace-nowrap cursor-pointer"
                style={
                  plan.highlighted
                    ? { background: "#ffffff", color: "#0A1628" }
                    : { border: "1.5px solid rgba(0,229,255,0.45)", color: "#00E5FF", background: "transparent" }
                }
              >
                {plan.cta}
                <i className="ri-arrow-right-line" />
              </Link>
            </div>
          ))}
        </div>

        {/* Bottom assurances */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm" style={{ color: "var(--color-text-muted)" }}>
          {[
            { icon: "ri-shield-check-line", text: "NDA signed before any discussion" },
            { icon: "ri-time-line", text: "Fixed timelines, no delays" },
            { icon: "ri-money-dollar-circle-line", text: "Milestone-based payments" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <i className={`${item.icon} text-electric-blue`} />
              {item.text}
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-blue/25 to-transparent" />
    </section>
  );
}
