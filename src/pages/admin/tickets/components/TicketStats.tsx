import { Ticket } from "@/mocks/dashboard";

interface TicketStatsProps {
  tickets: Ticket[];
}

export default function TicketStats({ tickets }: TicketStatsProps) {
  const open = tickets.filter((t) => t.status === "open").length;
  const inProgress = tickets.filter((t) => t.status === "in_progress").length;
  const resolved = tickets.filter((t) => t.status === "resolved").length;
  const urgent = tickets.filter((t) => t.priority === "urgent" && t.status !== "closed" && t.status !== "resolved").length;
  const unread = tickets.filter((t) => t.replies.length === 0 && t.status === "open").length;
  const total = tickets.length;

  const stats = [
    { label: "Total Tickets", value: total, icon: "ri-customer-service-line", color: "text-silver", border: "border-dark-border", bg: "" },
    { label: "Open", value: open, icon: "ri-inbox-line", color: "text-cyber-orange", border: "border-cyber-orange/20", bg: "bg-cyber-orange/5" },
    { label: "In Progress", value: inProgress, icon: "ri-loader-4-line", color: "text-electric-blue", border: "border-electric-blue/20", bg: "bg-electric-blue/5" },
    { label: "Resolved", value: resolved, icon: "ri-check-double-line", color: "text-cyber-green", border: "border-cyber-green/20", bg: "bg-cyber-green/5" },
    { label: "Urgent", value: urgent, icon: "ri-alarm-warning-line", color: "text-cyber-red", border: "border-cyber-red/20", bg: "bg-cyber-red/5" },
    { label: "Awaiting Reply", value: unread, icon: "ri-chat-new-line", color: "text-cyber-orange", border: "border-cyber-orange/20", bg: "bg-cyber-orange/5" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((s) => (
        <div key={s.label} className={`bg-dark-card border ${s.border} ${s.bg} rounded-xl p-4`}>
          <div className={`w-8 h-8 flex items-center justify-center mb-2 ${s.color}`}>
            <i className={`${s.icon} text-lg`} />
          </div>
          <div className={`text-2xl font-black mb-0.5 ${s.color}`} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {s.value}
          </div>
          <div className="text-silver-dim text-xs">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
