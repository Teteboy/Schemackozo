import { useRef, useEffect, useState } from "react";
import { Ticket, TicketReply } from "@/mocks/dashboard";

interface TicketThreadProps {
  ticket: Ticket;
  onReply: (message: string) => void;
  onStatusChange: (status: Ticket["status"]) => void;
  onPriorityChange: (priority: Ticket["priority"]) => void;
  onAssign: (assignee: string) => void;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

const statusOptions: { value: Ticket["status"]; label: string; color: string }[] = [
  { value: "open", label: "Open", color: "text-cyber-orange" },
  { value: "in_progress", label: "In Progress", color: "text-electric-blue" },
  { value: "resolved", label: "Resolved", color: "text-cyber-green" },
  { value: "closed", label: "Closed", color: "text-silver-dim" },
];

const priorityOptions: { value: Ticket["priority"]; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "text-silver-dim" },
  { value: "medium", label: "Medium", color: "text-cyber-orange" },
  { value: "high", label: "High", color: "text-cyber-red" },
  { value: "urgent", label: "Urgent", color: "text-cyber-red" },
];

const teamMembers = ["Alex Johnson", "Sarah Chen", "Marcus Williams", "Amara Diallo", "Kwame Asante", "Priya Sharma"];

const statusBadge: Record<string, string> = {
  open: "text-cyber-orange border-cyber-orange/30 bg-cyber-orange/10",
  in_progress: "text-electric-blue border-electric-blue/30 bg-electric-blue/10",
  resolved: "text-cyber-green border-cyber-green/30 bg-cyber-green/10",
  closed: "text-silver-dim border-dark-border bg-dark-border/30",
};

const priorityBadge: Record<string, string> = {
  low: "text-silver-dim border-dark-border",
  medium: "text-cyber-orange border-cyber-orange/30",
  high: "text-cyber-red border-cyber-red/30",
  urgent: "text-cyber-red border-cyber-red/30 bg-cyber-red/5",
};

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function isStaff(role: string) {
  return role !== "Client";
}

export default function TicketThread({ ticket, onReply, onStatusChange, onPriorityChange, onAssign }: TicketThreadProps) {
  const [replyText, setReplyText] = useState("");
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const [showAssignMenu, setShowAssignMenu] = useState(false);
  const [assignedTo, setAssignedTo] = useState("Marcus Williams");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket.replies]);

  const handleReply = () => {
    if (!replyText.trim()) return;
    onReply(replyText.trim());
    setReplyText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleReply();
    }
  };

  const handleAssign = (member: string) => {
    setAssignedTo(member);
    onAssign(member);
    setShowAssignMenu(false);
  };

  const canReply = ticket.status !== "closed";

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-dark-border flex-shrink-0">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-silver-dim text-xs font-mono">#{ticket.id.toUpperCase()}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusBadge[ticket.status]}`}>
                {ticket.status.replace("_", " ")}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityBadge[ticket.priority]}`}>
                {ticket.priority}
              </span>
            </div>
            <h2 className="text-white font-bold text-base leading-snug" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {ticket.subject}
            </h2>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-silver-dim">
          {ticket.projectName && (
            <div className="flex items-center gap-1.5">
              <i className="ri-folder-line text-electric-blue" />
              <span className="text-silver">{ticket.projectName}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <i className="ri-time-line" />
            <span>Opened {formatDate(ticket.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <i className="ri-chat-3-line" />
            <span>{ticket.replies.length} {ticket.replies.length === 1 ? "reply" : "replies"}</span>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="px-5 py-2.5 border-b border-dark-border bg-dark-panel/50 flex items-center gap-2 flex-wrap flex-shrink-0">
        {/* Status */}
        <div className="relative">
          <button
            onClick={() => { setShowStatusMenu((v) => !v); setShowPriorityMenu(false); setShowAssignMenu(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-border bg-dark-card text-silver text-xs font-medium hover:border-electric-blue/30 hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <i className="ri-flag-line text-xs" />
            Status
            <i className="ri-arrow-down-s-line text-xs" />
          </button>
          {showStatusMenu && (
            <div className="absolute top-full left-0 mt-1 w-40 bg-dark-panel border border-dark-border rounded-xl overflow-hidden z-20">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onStatusChange(opt.value); setShowStatusMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium hover:bg-dark-card transition-colors cursor-pointer ${opt.color} ${ticket.status === opt.value ? "bg-dark-card" : ""}`}
                >
                  {ticket.status === opt.value && <i className="ri-check-line text-xs" />}
                  {ticket.status !== opt.value && <span className="w-3" />}
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Priority */}
        <div className="relative">
          <button
            onClick={() => { setShowPriorityMenu((v) => !v); setShowStatusMenu(false); setShowAssignMenu(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-border bg-dark-card text-silver text-xs font-medium hover:border-electric-blue/30 hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <i className="ri-alarm-warning-line text-xs" />
            Priority
            <i className="ri-arrow-down-s-line text-xs" />
          </button>
          {showPriorityMenu && (
            <div className="absolute top-full left-0 mt-1 w-36 bg-dark-panel border border-dark-border rounded-xl overflow-hidden z-20">
              {priorityOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onPriorityChange(opt.value); setShowPriorityMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium hover:bg-dark-card transition-colors cursor-pointer ${opt.color} ${ticket.priority === opt.value ? "bg-dark-card" : ""}`}
                >
                  {ticket.priority === opt.value && <i className="ri-check-line text-xs" />}
                  {ticket.priority !== opt.value && <span className="w-3" />}
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Assign */}
        <div className="relative">
          <button
            onClick={() => { setShowAssignMenu((v) => !v); setShowStatusMenu(false); setShowPriorityMenu(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-border bg-dark-card text-silver text-xs font-medium hover:border-electric-blue/30 hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <i className="ri-user-line text-xs" />
            {assignedTo.split(" ")[0]}
            <i className="ri-arrow-down-s-line text-xs" />
          </button>
          {showAssignMenu && (
            <div className="absolute top-full left-0 mt-1 w-44 bg-dark-panel border border-dark-border rounded-xl overflow-hidden z-20">
              {teamMembers.map((m) => (
                <button
                  key={m}
                  onClick={() => handleAssign(m)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs text-silver hover:bg-dark-card hover:text-white transition-colors cursor-pointer ${assignedTo === m ? "bg-dark-card text-white" : ""}`}
                >
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-electric-blue/10 border border-electric-blue/20 text-electric-blue text-xs font-bold flex-shrink-0">
                    {getInitials(m)}
                  </div>
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Resolve shortcut */}
        {ticket.status !== "resolved" && ticket.status !== "closed" && (
          <button
            onClick={() => onStatusChange("resolved")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyber-green/30 bg-cyber-green/5 text-cyber-green text-xs font-medium hover:bg-cyber-green/10 transition-all cursor-pointer whitespace-nowrap ml-auto"
          >
            <i className="ri-check-double-line text-xs" />
            Mark Resolved
          </button>
        )}
        {ticket.status === "resolved" && (
          <button
            onClick={() => onStatusChange("closed")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-border text-silver-dim text-xs font-medium hover:text-white hover:border-electric-blue/30 transition-all cursor-pointer whitespace-nowrap ml-auto"
          >
            <i className="ri-lock-line text-xs" />
            Close Ticket
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 min-h-0">
        {/* Original message */}
        <MessageBubble
          author="Client"
          role="Client"
          message={ticket.message}
          time={ticket.createdAt}
          isStaff={false}
          isFirst
        />

        {/* Replies */}
        {ticket.replies.map((reply) => (
          <MessageBubble
            key={reply.id}
            author={reply.author}
            role={reply.role}
            message={reply.message}
            time={reply.createdAt}
            isStaff={isStaff(reply.role)}
          />
        ))}

        {/* Status change events */}
        {ticket.status === "resolved" && (
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-dark-border" />
            <span className="text-cyber-green text-xs flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyber-green/20 bg-cyber-green/5 whitespace-nowrap">
              <i className="ri-check-double-line" />
              Ticket resolved
            </span>
            <div className="flex-1 h-px bg-dark-border" />
          </div>
        )}
        {ticket.status === "closed" && (
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-dark-border" />
            <span className="text-silver-dim text-xs flex items-center gap-1.5 px-3 py-1 rounded-full border border-dark-border whitespace-nowrap">
              <i className="ri-lock-line" />
              Ticket closed
            </span>
            <div className="flex-1 h-px bg-dark-border" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Reply box */}
      {canReply ? (
        <div className="px-5 py-4 border-t border-dark-border flex-shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-xs font-black flex-shrink-0 mt-0.5">
              AJ
            </div>
            <div className="flex-1">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                placeholder="Write a reply... (Ctrl+Enter to send)"
                className="w-full bg-deep-black border border-dark-border rounded-xl px-4 py-3 text-white text-sm placeholder-silver-dim focus:outline-none focus:border-electric-blue/40 transition-colors resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-silver-dim text-xs">Replying as <strong className="text-silver">Alex Johnson</strong> · Support Engineer</span>
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                  className="flex items-center gap-2 bg-electric-blue text-deep-black font-bold px-4 py-2 rounded-lg text-xs hover:shadow-glow-blue transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <i className="ri-send-plane-line" />
                  Send Reply
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-5 py-4 border-t border-dark-border flex-shrink-0">
          <div className="flex items-center justify-center gap-2 text-silver-dim text-sm py-2">
            <i className="ri-lock-line text-sm" />
            This ticket is closed. Reopen it to reply.
            <button
              onClick={() => onStatusChange("open")}
              className="text-electric-blue font-medium hover:underline cursor-pointer ml-1"
            >
              Reopen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface MessageBubbleProps {
  author: string;
  role: string;
  message: string;
  time: string;
  isStaff: boolean;
  isFirst?: boolean;
}

function MessageBubble({ author, role, message, time, isStaff, isFirst }: MessageBubbleProps) {
  const initials = isFirst ? "CL" : author.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className={`flex gap-3 ${isStaff ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0 ${
        isStaff
          ? "bg-electric-blue/10 border border-electric-blue/20 text-electric-blue"
          : "bg-dark-border border border-dark-border text-silver"
      }`}>
        {initials}
      </div>

      {/* Bubble */}
      <div className={`flex-1 max-w-[85%] ${isStaff ? "items-end" : "items-start"} flex flex-col`}>
        <div className={`rounded-2xl px-4 py-3 ${
          isStaff
            ? "bg-electric-blue/8 border border-electric-blue/15 rounded-tr-sm"
            : "bg-dark-card border border-dark-border rounded-tl-sm"
        }`}>
          <div className={`flex items-center gap-2 mb-1.5 ${isStaff ? "flex-row-reverse" : ""}`}>
            <span className="text-white text-xs font-semibold">{isFirst ? "Client" : author}</span>
            <span className={`text-xs ${isStaff ? "text-electric-blue/70" : "text-silver-dim"}`}>{role}</span>
          </div>
          <p className="text-silver text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
        </div>
        <span className="text-silver-dim text-xs mt-1 px-1">{timeAgo(time)}</span>
      </div>
    </div>
  );
}
