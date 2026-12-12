import { FormEvent, useEffect, useRef, useState } from "react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Avatar, Button, Empty, FormModal, IconButton, Spinner, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";

export default function OsMessages() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const channels = useFetch<any[]>("/os/channels");
  const team = useFetch<any[]>("/users/team");
  const [active, setActive] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [channel, setChannel] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");
  const [newCh, setNewCh] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const end = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);

  useEffect(() => { if (!active && channels.data?.length) setActive(channels.data.find((c) => c.name === "general")?.id ?? channels.data[0].id); }, [channels.data, active]);

  useEffect(() => {
    if (!active) return;
    let on = true;
    setLoading(true); setMsgs([]); last.current = null;
    api.get(`/os/channels/${active}/messages`).then((r) => { if (!on) return; const d = r.data.data; setChannel(d.channel); setMsgs(d.messages); last.current = d.messages.at(-1)?.created_at ?? null; }).finally(() => on && setLoading(false));
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const r = await api.get(`/os/channels/${active}/messages`, { params: last.current ? { after: last.current } : {} });
        const fresh = r.data.data.messages;
        if (on && fresh.length) { setMsgs((m) => [...m, ...fresh.filter((x: any) => !m.some((y) => y.id === x.id))]); last.current = fresh.at(-1).created_at; }
      } catch { /* polling silencieux */ }
    }, 12000);
    return () => { on = false; clearInterval(timer); };
  }, [active]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length, active]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text || !active) return;
    setBody("");
    const m = await run<any>(() => api.post(`/os/channels/${active}/messages`, { body: text }));
    if (m) { setMsgs((x) => [...x, { ...m, author_name: user?.name, author_avatar: user?.avatarUrl }]); last.current = m.created_at; }
  };
  const openDm = async (uid: string) => { const c = await run<any>(() => api.post("/os/channels/dm", { user_id: uid })); if (c) { await channels.reload(); setActive(c.id); } };
  const list = channels.data ?? [];
  const groups = [[t("Canaux", "Channels"), list.filter((c) => c.type !== "dm")], [t("Messages directs", "Direct messages"), list.filter((c) => c.type === "dm")]] as const;
  const canPost = channel && (channel.type !== "announcement" || user?.role === "admin");
  return (
    <div className="grid h-[calc(100vh-9rem)] min-h-[32rem] overflow-hidden rounded-2xl border border-trait bg-white shadow-n1 lg:grid-cols-[17rem_1fr]">
      <aside className="flex min-h-0 flex-col border-b border-trait bg-brume lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-3"><h1 className="font-manrope text-lg font-extrabold text-encre-900">Messages</h1><IconButton icon="ri-add-line" label={t("Nouveau canal", "New channel")} onClick={() => setNewCh(true)} /></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {groups.map(([title, items]) => (
            <div key={title} className="mb-3"><div className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-encre-500">{title}</div>
              {items.map((c) => <button key={c.id} onClick={() => setActive(c.id)} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm ${active === c.id ? "bg-azur-600 font-semibold text-white" : "text-encre-700 hover:bg-white"}`}><span className="truncate">{c.type === "dm" ? "" : c.type === "announcement" ? "📣 " : "# "}{c.label}</span>{c.unread > 0 && active !== c.id && <span className="rounded-full bg-azur-600 px-1.5 text-xs font-bold text-white">{c.unread}</span>}</button>)}
              {title === groups[1][0] && <div className="mt-2 px-2"><select aria-label={t("Nouveau message direct", "New direct message")} className="w-full rounded-lg border border-trait-fort bg-white px-2 py-1.5 text-xs" value="" onChange={(e) => e.target.value && openDm(e.target.value)}><option value="">+ {t("Nouveau message direct", "New direct message")}</option>{(team.data ?? []).filter((u) => u.id !== user?.id).map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}</select></div>}
            </div>))}
        </div>
      </aside>
      <section className="flex min-h-0 flex-col">
        {!active ? <Empty icon="ri-chat-3-line" title={t("Choisissez un canal", "Pick a channel")} /> : (<>
          <header className="border-b border-trait px-5 py-3"><div className="font-manrope font-extrabold text-encre-900">{channel?.type === "dm" ? channels.data?.find((c) => c.id === active)?.label : `# ${channel?.name ?? ""}`}</div>{channel?.description && <div className="text-xs text-encre-500">{channel.description}</div>}</header>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4" aria-live="polite">
            {loading ? <Spinner /> : msgs.length === 0 ? <Empty icon="ri-chat-smile-3-line" title={t("Aucun message", "No messages yet")} text={t("Lancez la conversation.", "Start the conversation.")} /> : msgs.map((m) => (
              <div key={m.id} className="group flex gap-3"><Avatar name={m.author_name} src={m.author_avatar} />
                <div className="min-w-0 flex-1"><div className="flex items-baseline gap-2"><span className="text-sm font-bold text-encre-900">{m.author_name ?? t("Utilisateur supprimé", "Deleted user")}</span><span className="text-xs text-encre-500">{f.dateTime(m.created_at)}{m.edited_at ? ` · ${t("modifié", "edited")}` : ""}</span>
                  {m.author_id === user?.id && <span className="ml-auto hidden gap-1 group-hover:flex"><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setEditing(m)} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer ce message ?", "Delete this message?"))) { if (await run(() => api.delete(`/os/messages/${m.id}`))) setMsgs((x) => x.filter((y) => y.id !== m.id)); } }} /></span>}</div>
                  <p className="whitespace-pre-wrap break-words text-sm text-encre-900">{m.body}</p></div></div>))}
            <div ref={end} />
          </div>
          {canPost ? <form onSubmit={send} className="flex gap-2 border-t border-trait p-3"><input aria-label="Message" className="flex-1 rounded-lg border border-trait-fort px-3 py-2.5 text-sm focus:border-azur-600 focus:outline-none focus:ring-2 focus:ring-azur-600/30" placeholder={t("Écrire un message…", "Write a message…")} value={body} onChange={(e) => setBody(e.target.value)} /><Button type="submit" icon="ri-send-plane-fill" disabled={!body.trim()}>{t("Envoyer", "Send")}</Button></form> : <p className="border-t border-trait p-3 text-center text-sm text-encre-500">{t("Seuls les administrateurs publient dans ce canal.", "Only admins can post in this channel.")}</p>}
        </>)}
      </section>
      <FormModal open={newCh} onClose={() => setNewCh(false)} title={t("Nouveau canal", "New channel")} fields={[{ name: "name", label: t("Nom", "Name"), required: true, hint: t("minuscules, chiffres et tirets", "lowercase, digits and dashes") }, { name: "description", label: "Description", span: 2 }, { name: "type", label: t("Visibilité", "Visibility"), type: "select", required: true, options: [{ value: "public", label: t("Public", "Public") }, { value: "private", label: t("Privé", "Private") }] }, { name: "members", label: t("Membres (canal privé)", "Members (private channel)"), type: "multiselect", options: (team.data ?? []).filter((u) => u.id !== user?.id).map((u) => ({ value: u.id, label: u.full_name })) }]} initial={{ type: "public" }}
        onSubmit={async (v) => { const c = await run<any>(() => api.post("/os/channels", v), t("Canal créé", "Channel created")); if (c) { await channels.reload(); setActive(c.id); } return !!c; }} />
      <FormModal open={!!editing} onClose={() => setEditing(null)} title={t("Modifier le message", "Edit message")} initial={editing} fields={[{ name: "body", label: "Message", type: "textarea", required: true }]}
        onSubmit={async (v) => { const r = await run<any>(() => api.patch(`/os/messages/${editing.id}`, { body: v.body })); if (r) setMsgs((x) => x.map((y) => (y.id === editing.id ? { ...y, body: v.body, edited_at: new Date().toISOString() } : y))); return !!r; }} />
      {node}
    </div>
  );
}
