import { useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, inputCls, PageHeader, Segmented, useAction, useFetch, useT } from "../../kit";

export default function AdminCommunications() {
  const { t } = useT();
  const [type, setType] = useState<"client" | "team">("client");
  const clients = useFetch<any[]>("/clients");
  const team = useFetch<any[]>("/users/team");
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const { run, busy } = useAction();
  const list = type === "client" ? (clients.data ?? []).map((c) => ({ id: c.id, label: `${c.company_name} — ${c.email}` })) : (team.data ?? []).map((u) => ({ id: u.id, label: `${u.full_name} — ${u.email}` }));
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => api.post("/users/send-email", { toId: to, toType: type, subject, message }), t("Email envoyé", "Email sent"))) { setSubject(""); setMessage(""); }
  };
  return (
    <>
      <PageHeader title="Communications" sub={t("Envoyez un email à un client ou à un membre de l'équipe.", "Send an email to a client or team member.")} />
      <Card className="max-w-3xl">
        <form onSubmit={send} className="space-y-4">
          <Segmented value={type} onChange={(v) => { setType(v); setTo(""); }} options={[{ value: "client", label: "Client" }, { value: "team", label: t("Équipe", "Team") }]} />
          <Async state={type === "client" ? clients : team}>{() => (
            <label className="block text-sm font-semibold text-encre-900">{t("Destinataire", "Recipient")}
              <select required className={inputCls} value={to} onChange={(e) => setTo(e.target.value)}><option value="">—</option>{list.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
          )}</Async>
          <label className="block text-sm font-semibold text-encre-900">{t("Objet", "Subject")}<input required className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
          <label className="block text-sm font-semibold text-encre-900">Message<textarea required rows={8} className={inputCls} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          <div className="flex justify-end"><Button type="submit" icon="ri-send-plane-line" disabled={busy || !to}>{t("Envoyer", "Send")}</Button></div>
        </form>
      </Card>
    </>
  );
}
