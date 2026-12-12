import { useState } from "react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Async, Avatar, Button, Card, DataTable, Empty, FormModal, IconButton, PageHeader, Pill, SearchBox, useAction, useConfirm, useFetch, useFmt, useT, type FieldDef } from "../../kit";

export default function AdminTeam() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth() as any;
  const st = useFetch<any[]>("/users/team");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<{ kind: "new" | "edit" | "otp"; u?: any } | null>(null);
  const roles = [{ value: "staff", label: t("Équipe (staff)", "Staff") }, { value: "admin", label: "Admin" }];
  const newFields: FieldDef[] = [
    { name: "full_name", label: t("Nom complet", "Full name"), required: true }, { name: "email", label: "Email", type: "email", required: true },
    { name: "job_title", label: t("Poste", "Job title") }, { name: "role", label: t("Rôle", "Role"), type: "select", required: true, options: roles },
    { name: "password", label: t("Mot de passe temporaire", "Temporary password"), type: "password", required: true, span: 2, hint: t("6 caractères minimum. Communiquez-le de façon sécurisée.", "At least 6 characters. Share it securely.") },
  ];
  const rows = (st.data ?? []).filter((u) => !q || `${u.full_name} ${u.email} ${u.job_title}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title={t("Équipe", "Team")} sub={t("Comptes internes, rôles et accès.", "Internal accounts, roles and access.")} actions={<Button icon="ri-user-add-line" onClick={() => setModal({ kind: "new" })}>{t("Nouveau membre", "New member")}</Button>} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} /></div>
      <Card pad={false}>
        <Async state={st}>{() => (
          <DataTable rows={rows} empty={<Empty icon="ri-team-line" title={t("Aucun membre", "No members")} />}
            columns={[
              { key: "n", header: t("Membre", "Member"), sort: (r) => r.full_name, render: (r) => <div className="flex items-center gap-3"><Avatar name={r.full_name} src={r.avatar_url} /><div><div className="font-semibold text-encre-900">{r.full_name}</div><div className="text-xs text-encre-500">{r.email}</div></div></div> },
              { key: "j", header: t("Poste", "Title"), render: (r) => r.job_title || "—" },
              { key: "r", header: t("Rôle", "Role"), render: (r) => <Pill tone={r.role === "admin" ? "violet" : "azur"}>{r.role}</Pill> },
              { key: "p", header: t("Projets", "Projects"), render: (r) => r.projects ?? r.project_count ?? 0 },
              { key: "c", header: t("Depuis", "Since"), sort: (r) => r.created_at, render: (r) => f.date(r.created_at) },
              { key: "a", header: "", align: "right", render: (r) => (
                <div className="flex justify-end gap-1">
                  <IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setModal({ kind: "edit", u: r })} />
                  <IconButton icon="ri-key-2-line" label={t("Mot de passe à usage unique", "One-time password")} onClick={() => setModal({ kind: "otp", u: r })} />
                  {r.id !== user?.id && <IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t(`Supprimer ${r.full_name} ?`, `Delete ${r.full_name}?`))) { if (await run(() => api.delete(`/users/${r.id}`), t("Membre supprimé", "Member deleted"))) st.reload(); } }} />}
                </div>) },
            ]} />
        )}</Async>
      </Card>
      <FormModal open={modal?.kind === "new"} onClose={() => setModal(null)} title={t("Nouveau membre", "New member")} fields={newFields} initial={{ role: "staff" }}
        onSubmit={async (v) => { const r = await run(() => api.post("/users", v), t("Compte créé", "Account created")); if (r) st.reload(); return !!r; }} />
      <FormModal open={modal?.kind === "edit"} onClose={() => setModal(null)} title={t("Modifier le membre", "Edit member")} initial={modal?.u}
        fields={[{ name: "full_name", label: t("Nom complet", "Full name"), required: true }, { name: "job_title", label: t("Poste", "Job title") }, { name: "role", label: t("Rôle", "Role"), type: "select", required: true, options: roles }]}
        onSubmit={async (v) => { const r = await run(async () => { await api.patch(`/users/${modal!.u.id}`, { full_name: v.full_name, job_title: v.job_title }); return api.patch(`/users/${modal!.u.id}/role`, { role: v.role }); }, t("Membre mis à jour", "Member updated")); if (r) st.reload(); return !!r; }} />
      <FormModal open={modal?.kind === "otp"} onClose={() => setModal(null)} title={t("Mot de passe à usage unique", "One-time password")}
        fields={[{ name: "one_time_password", label: t("Nouveau mot de passe", "New password"), type: "password", required: true, hint: t("Le membre devra le changer à la connexion.", "The member must change it at sign-in.") }]}
        onSubmit={async (v) => !!(await run(() => api.patch(`/users/${modal!.u.id}/otp`, { one_time_password: v.one_time_password, reset_otp_used: true }), t("Mot de passe défini", "Password set")))} />
      {node}
    </>
  );
}
