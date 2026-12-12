import { useState } from "react";
import api from "@/services/api";
import { Async, Button, Card, DataTable, Empty, FormModal, IconButton, PageHeader, StatusPill, Pill, Tabs, useAction, useConfirm, useFetch, useFmt, useT } from "../../kit";

export default function OsDev() {
  const { t } = useT();
  const f = useFmt();
  const [tab, setTab] = useState<"repos" | "deploys">("deploys");
  const repos = useFetch<any[]>("/os/repos");
  const deps = useFetch<any[]>("/os/deployments");
  const projects = useFetch<any[]>("/projects");
  const { run } = useAction();
  const { confirm, node } = useConfirm();
  const [modal, setModal] = useState<{ kind: "repo" | "deploy"; item?: any } | null>(null);
  const pOpts = (projects.data ?? []).map((p) => ({ value: p.id, label: p.title }));
  const rOpts = (repos.data ?? []).map((r) => ({ value: r.id, label: r.name }));
  const env = ["production", "staging", "development"].map((v) => ({ value: v, label: v }));
  return (
    <>
      <PageHeader title="Dev Studio" sub={t("Dépôts de code et historique des déploiements.", "Code repositories and deployment history.")}
        actions={<Button icon="ri-add-line" onClick={() => setModal({ kind: tab === "repos" ? "repo" : "deploy" })}>{tab === "repos" ? t("Nouveau dépôt", "New repository") : t("Enregistrer un déploiement", "Record a deployment")}</Button>} />
      <div className="mb-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: "deploys", label: t("Déploiements", "Deployments"), count: deps.data?.length }, { value: "repos", label: t("Dépôts", "Repositories"), count: repos.data?.length }]} /></div>
      {tab === "repos" ? (
        <Async state={repos}>{(rows) => rows.length === 0 ? <Card><Empty icon="ri-git-repository-line" title={t("Aucun dépôt", "No repositories")} /></Card> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.map((r) => (
            <Card key={r.id}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-manrope font-extrabold text-azur-700 hover:underline"><i className="ri-git-repository-line" aria-hidden /><span className="truncate">{r.name}</span></a><p className="mt-1 text-sm text-encre-500">{r.description || "—"}</p></div><Pill tone={r.visibility === "public" ? "vert" : "gris"}>{r.visibility}</Pill></div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-encre-500">{r.language && <Pill tone="violet">{r.language}</Pill>}<Pill><i className="ri-git-branch-line" aria-hidden /> {r.default_branch}</Pill>{projects.data?.find((p) => p.id === r.project_id) && <Pill tone="azur">{projects.data.find((p) => p.id === r.project_id).title}</Pill>}</div>
              <div className="mt-3 flex justify-end gap-1"><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setModal({ kind: "repo", item: r })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer ce dépôt ?", "Delete this repository?"))) { if (await run(() => api.delete(`/os/repos/${r.id}`))) repos.reload(); } }} /></div></Card>))}</div>)}</Async>
      ) : (
        <Card pad={false}><Async state={deps}>{(rows) => <DataTable rows={rows} empty={<Empty icon="ri-rocket-line" title={t("Aucun déploiement", "No deployments")} />} columns={[
          { key: "d", header: "Date", sort: (r) => r.created_at, render: (r) => f.dateTime(r.created_at) },
          { key: "p", header: t("Projet", "Project"), render: (r) => <span className="font-semibold text-encre-900">{pOpts.find((p) => p.value === r.project_id)?.label ?? "—"}</span> },
          { key: "e", header: t("Environnement", "Environment"), render: (r) => <Pill tone={r.environment === "production" ? "rouge" : "azur"}>{r.environment}</Pill> },
          { key: "v", header: "Version", render: (r) => <code className="text-xs">{r.version ?? "—"}</code> },
          { key: "b", header: "Branche · commit", render: (r) => <code className="text-xs">{r.branch ?? "—"}{r.commit_sha ? ` · ${String(r.commit_sha).slice(0, 7)}` : ""}</code> },
          { key: "s", header: t("Statut", "Status"), render: (r) => <StatusPill value={r.status} /> },
          { key: "x", header: "", align: "right" as const, render: (r) => <div className="flex justify-end"><IconButton icon="ri-edit-line" label={t("Modifier", "Edit")} onClick={() => setModal({ kind: "deploy", item: r })} /><IconButton icon="ri-delete-bin-line" tone="danger" label={t("Supprimer", "Delete")} onClick={async () => { if (await confirm(t("Supprimer cet enregistrement ?", "Delete this record?"))) { if (await run(() => api.delete(`/os/deployments/${r.id}`))) deps.reload(); } }} /></div> },
        ]} />}</Async></Card>
      )}
      <FormModal open={modal?.kind === "repo"} onClose={() => setModal(null)} title={modal?.item ? t("Modifier le dépôt", "Edit repository") : t("Nouveau dépôt", "New repository")} initial={modal?.item ?? { visibility: "private", default_branch: "main" }}
        fields={[{ name: "name", label: t("Nom", "Name"), required: true }, { name: "url", label: "URL", type: "url", required: true }, { name: "language", label: t("Langage", "Language") }, { name: "default_branch", label: t("Branche par défaut", "Default branch") }, { name: "visibility", label: t("Visibilité", "Visibility"), type: "select", required: true, options: [{ value: "private", label: "private" }, { value: "public", label: "public" }] }, { name: "project_id", label: t("Projet", "Project"), type: "select", options: pOpts }, { name: "description", label: "Description", span: 2 }]}
        onSubmit={async (v) => { const b = { ...v, project_id: v.project_id || null, language: v.language || undefined, description: v.description || undefined }; const ok = await run(() => (modal?.item ? api.patch(`/os/repos/${modal.item.id}`, b) : api.post("/os/repos", b)), t("Dépôt enregistré", "Repository saved")); if (ok) repos.reload(); return !!ok; }} />
      <FormModal open={modal?.kind === "deploy"} onClose={() => setModal(null)} title={modal?.item ? t("Modifier le déploiement", "Edit deployment") : t("Enregistrer un déploiement", "Record a deployment")} initial={modal?.item ?? { environment: "production", status: "success" }}
        fields={[{ name: "project_id", label: t("Projet", "Project"), type: "select", options: pOpts }, { name: "repo_id", label: t("Dépôt", "Repository"), type: "select", options: rOpts }, { name: "environment", label: t("Environnement", "Environment"), type: "select", required: true, options: env }, { name: "status", label: t("Statut", "Status"), type: "select", required: true, options: ["pending", "success", "failed", "rolled_back"].map((v) => ({ value: v, label: v })) }, { name: "version", label: "Version" }, { name: "branch", label: t("Branche", "Branch") }, { name: "commit_sha", label: "Commit" }, { name: "notes", label: "Notes", type: "textarea", rows: 3 }]}
        onSubmit={async (v) => { const b = { ...v, project_id: v.project_id || null, repo_id: v.repo_id || null, version: v.version || undefined, branch: v.branch || undefined, commit_sha: v.commit_sha || undefined, notes: v.notes || undefined }; const ok = await run(() => (modal?.item ? api.patch(`/os/deployments/${modal.item.id}`, b) : api.post("/os/deployments", b)), t("Déploiement enregistré", "Deployment saved")); if (ok) deps.reload(); return !!ok; }} />
      {node}
    </>
  );
}
