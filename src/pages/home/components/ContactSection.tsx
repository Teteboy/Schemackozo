import { useState, FormEvent } from "react";

const serviceOptions = [
  "SaaS Application",
  "Web & Mobile App",
  "Automation System",
  "Fintech Integration",
  "Trading System",
  "AI Tools & Agents",
  "Other",
];

interface ContactSectionProps {
  id?: string;
}

export default function ContactSection({ id }: ContactSectionProps) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const message = (form.elements.namedItem("message") as HTMLTextAreaElement)?.value || "";
    if (message.length > 500) return;

    setLoading(true);
    const data = new FormData(form);
    const params = new URLSearchParams();
    data.forEach((value, key) => params.append(key, value.toString()));

    try {
      await fetch("https://readdy.ai/api/form/d7gki9aispognpoj31eg", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      });
      setSubmitted(true);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id={id || "contact"} className="bg-deep-black py-24 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left */}
          <div>
            <span className="inline-block text-electric-blue text-xs font-semibold uppercase tracking-widest mb-4 px-3 py-1 border border-electric-blue/30 rounded-full bg-electric-blue/5">
              Get In Touch
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Ready to Build<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-blue to-cyber-blue">
                Something Great?
              </span>
            </h2>
            <p className="text-silver text-base leading-relaxed mb-10">
              Tell us about your project and we'll get back to you within 24 hours with a tailored proposal and timeline.
            </p>

            <div className="space-y-6">
              {[
                { icon: "ri-mail-line", label: "Email Us", value: "info@schemackozo.com" },
                { icon: "ri-time-line", label: "Response Time", value: "Within 24 hours" },
                { icon: "ri-global-line", label: "Availability", value: "Mon–Fri, 9am–6pm UTC" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-dark-card border border-dark-border text-electric-blue flex-shrink-0">
                    <i className={`${item.icon} text-lg`} />
                  </div>
                  <div>
                    <div className="text-silver-dim text-xs uppercase tracking-wider">{item.label}</div>
                    <div className="text-white text-sm font-medium">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div className="bg-dark-card border border-dark-border rounded-2xl p-7">
            {submitted ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-cyber-green/10 border border-cyber-green/30 mx-auto mb-5">
                  <i className="ri-check-line text-2xl text-cyber-green" />
                </div>
                <h3 className="text-white font-bold text-xl mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Message Sent!
                </h3>
                <p className="text-silver text-sm">We'll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form
                data-readdy-form
                id="contact-lead-form"
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-silver text-xs font-medium mb-2 uppercase tracking-wider">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="John Smith"
                      className="w-full bg-deep-black border border-dark-border rounded-lg px-4 py-3 text-white text-sm placeholder-silver-dim focus:outline-none focus:border-electric-blue/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-silver text-xs font-medium mb-2 uppercase tracking-wider">Email *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="john@company.com"
                      className="w-full bg-deep-black border border-dark-border rounded-lg px-4 py-3 text-white text-sm placeholder-silver-dim focus:outline-none focus:border-electric-blue/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-silver text-xs font-medium mb-2 uppercase tracking-wider">Company</label>
                  <input
                    type="text"
                    name="company"
                    placeholder="Your Company Name"
                    className="w-full bg-deep-black border border-dark-border rounded-lg px-4 py-3 text-white text-sm placeholder-silver-dim focus:outline-none focus:border-electric-blue/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-silver text-xs font-medium mb-2 uppercase tracking-wider">Service Interest *</label>
                  <select
                    name="service_interest"
                    required
                    className="w-full bg-deep-black border border-dark-border rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-electric-blue/50 transition-colors cursor-pointer"
                  >
                    <option value="">Select a service...</option>
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-silver text-xs font-medium mb-2 uppercase tracking-wider">
                    Project Details *
                    <span className={`ml-2 font-normal normal-case ${charCount > 450 ? "text-cyber-red" : "text-silver-dim"}`}>
                      ({charCount}/500)
                    </span>
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    maxLength={500}
                    placeholder="Tell us about your project, goals, and timeline..."
                    onChange={(e) => setCharCount(e.target.value.length)}
                    className="w-full bg-deep-black border border-dark-border rounded-lg px-4 py-3 text-white text-sm placeholder-silver-dim focus:outline-none focus:border-electric-blue/50 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || charCount > 500}
                  className="w-full bg-electric-blue text-deep-black font-bold py-3.5 rounded-xl hover:shadow-glow-blue transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer text-sm"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <i className="ri-loader-4-line animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    "Send Message"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
