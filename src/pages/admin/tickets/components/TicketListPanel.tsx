import { Ticket } from "@/mocks/dashboard";

interface TicketListPanelProps {
  tickets: Ticket[];
  selected: Ticket | null;
  onSelect: (ticket: Ticket) => void;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  open: { label: "Open", color: "text-cyber-orange border-cyber-orange/30 bg-cyber-orange/10" },
  in_progress: { label: "In Progress", color: "text-electric-blue border-electric-blue/30 bg-electric-blue/10" },
  resolved: { label: "Resolved", color: "text-cyber-green border-cyber-green/30 bg-cyber-green/10" },
  closed: { label: "Closed", color: "text-silver-dim border-dark-border bg-dark-border/30" },
};

const priorityDot: Record<string, string> = {
  low: "bg-silver-dim",
  medium: "bg-cyber-orange",
  high: "bg-cyber-red",
  urgent: "bg-cyber-red animate-pulse",
};

const priorityLabel: Record<string, string> = {
  low: "text-silver-dim",
  medium: "text-cyber-orange",
  high: "text-cyber-red",
  urgent: "text-cyber-red",
};

export default function TicketListPanel({ tickets, selected, onSelect }: TicketListPanelProps) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-dark-card border border-dark-border mb-3">
          <i className="ri-search-line text-xl text-silver-dim" />
        </div>
        <p className="text-silver text-sm font-medium">No tickets found</p>
        <p className="text-silver-dim text-xs mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-dark-border">
      {tickets.map((ticket) => {
        const isSelected = selected?.id === ticket.id;
        const sc = statusConfig[ticket.status];
        const hasUnread = ticket.replies.length === 0 && ticket.status === "open";

        return (
          <div
            key={ticket.id}
            onClick={() => onSelect(ticket)}
            className={`group px-4 py-4 cursor-pointer transition-all duration-200 ${
              isSelected
                ? "bg-electric-blue/5 border-l-2 border-l-electric-blue"
                : "hover:bg-dark-card/60 border-l-2 border-l-transparent"
            }`}
          >
            {/* Top row */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                {hasUnread && (
                  <span className="w-2 h-2 rounded-full bg-cyber-orange flex-shrink-0 mt-1.5" />
                )}
                <p className={`text-sm font-semibold leading-snug line-clamp-2 ${isSelected ? "text-electric-blue" : "text-white group-hover:text-electric-blue transition-colors"}`}>
                  {ticket.subject}
                </p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap flex-shrink-0 ${sc.color}`}>
                {sc.label}
              </span>
            </div>

            {/* Preview */}
            <p className="text-silver-dim text-xs line-clamp-1 mb-2.5 pl-4">
              {ticket.message}
            </p>

            {/* Meta row */}
            <div className="flex items-center gap-3 pl-4">
              {/* Priority */}
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityDot[ticket.priority]}`} />
                <span className={`text-xs font-medium capitalize ${priorityLabel[ticket.priority]}`}>
                  {ticket.priority}
                </span>
              </div>

              {/* Project */}
              {ticket.projectName && (
                <span className="text-silver-dim text-xs truncate max-w-[120px]">
                  {ticket.projectName.split("—")[0].trim()}
                </span>
              )}

              {/* Replies */}
              {ticket.replies.length > 0 && (
                <div className="flex items-center gap-1 text-silver-dim text-xs ml-auto">
                  <i className="ri-chat-3-line text-xs" />
                  {ticket.replies.length}
                </div>
              )}

              {/* Time */}
              <span className="text-silver-dim text-xs ml-auto whitespace-nowrap">
                {timeAgo(ticket.createdAt)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
