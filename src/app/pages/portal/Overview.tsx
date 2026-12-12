import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Async, Card, Empty, PageHeader, Progress, Stat, StatusPill, useFetch, useFmt, useT } from "../../kit";
import { StageTracker } from "../../shared";
import { Btn } from "@/site/ui";

export default function PortalOverview() {
  const { t } = useT();
  const f = useFmt();
  const { user } = useAuth();
  const st = useFetch<any>("/dashboard/client");
  return (
    <>
      <PageHeader title={`${t("Bonjour", "Hello")}, ${user?.name?.split(" ")[0] ?? ""}`} sub={t("Voici l'état de vos projets, de votre support et de votre facturation.", "Here is the status of your projects, support and billing.")}
        actions={<><Btn to="/dashboard/tickets?new=1" variant="secondary" size="sm">{t("Ouvrir un ticket", "Open a ticket")}</Btn><Btn to="/devis" size="sm">{t("Nouveau projet", "New project")}</Btn></>} />
      <Async state={st}>{(d) => {
        const active = d.projects.filter((p: any) => p.status === "active");
        const due = d.invoices.filter((i: any) => i.status === "sent" || i.status === "overdue");
        const open = d.tickets.filter((x: any) => x.status === "open" || x.status === "in_progress");
        const lead = active[0];
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label={t("Projets actifs", "Active projects")} value={active.length} icon="ri-folder-chart-line" />
              <Stat label={t("Tickets ouverts", "Open tickets")} value={open.length} icon="ri-customer-service-2-line" tone={open.length ? "ambre" : "gris"} />
              <Stat label={t("Factures à régler", "Invoices due")} value={due.length} icon="ri-bill-line" tone={due.some((i: any) => i.status === "overdue") ? "rouge" : "azur"} hint={due.length ? f.money(due.reduce((a: number, i: any) => a + i.amount, 0)) : undefined} />
              <Stat label={t("Abonnement", "Subscription")} value={d.subscription ? d.subscription.plan : "—"} icon="ri-vip-crown-line" tone="vert" hint={d.subscription ? `${f.money(d.subscription.amount)} / ${d.subscription.billing_cycle === "annual" ? t("an", "yr") : t("mois", "mo")}` : undefined} />
            </div>
            {lead && (
              <Card title={lead.title} actions={<Link to={`/dashboard/projects/${lead.id}`} className="text-sm font-semibold text-azur-700 hover:underline">{t("Ouvrir", "Open")}</Link>}>
                <StageTracker stage={lead.stage} />
                <div className="mt-5 grid items-center gap-4 sm:grid-cols-[1fr_auto]"><div><div className="mb-1 flex justify-between text-sm"><span className="text-encre-500">{t("Avancement", "Progress")}</span><span className="font-semibold text-encre-900">{lead.progress}%</span></div><Progress value={lead.progress} /></div><p className="text-sm text-encre-500">{t("Échéance", "Due")} : <span className="font-semibold text-encre-900">{lead.due_date ? f.date(lead.due_date) : "—"}</span></p></div>
              </Card>
            )}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card pad={false} title={t("Projets", "Projects")} actions={<Link to="/dashboard/projects" className="text-sm font-semibold text-azur-700 hover:underline">{t("Tout voir", "View all")}</Link>}>
                {d.projects.length === 0 ? <Empty icon="ri-folder-add-line" title={t("Aucun projet", "No projects")} text={t("Vos projets apparaîtront ici dès leur création.", "Your projects will appear here once created.")} /> : (
                  <ul className="divide-y divide-trait">{d.projects.slice(0, 5).map((p: any) => <li key={p.id}><Link to={`/dashboard/projects/${p.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-azur-50/50"><div className="min-w-0 flex-1"><p className="truncate font-semibold text-encre-900">{p.title}</p><div className="mt-1.5 flex items-center gap-3"><div className="w-28"><Progress value={p.progress} /></div><span className="text-xs text-encre-500">{p.progress}%</span></div></div><StatusPill value={p.stage} /></Link></li>)}</ul>
                )}
              </Card>
              <Card pad={false} title={t("Derniers tickets", "Latest tickets")} actions={<Link to="/dashboard/tickets" className="text-sm font-semibold text-azur-700 hover:underline">{t("Tout voir", "View all")}</Link>}>
                {d.tickets.length === 0 ? <Empty icon="ri-customer-service-2-line" title={t("Aucun ticket", "No tickets")} text={t("Besoin d'aide ? Ouvrez un ticket, nous répondons sous un jour ouvré.", "Need help? Open a ticket, we reply within one business day.")} /> : (
                  <ul className="divide-y divide-trait">{d.tickets.map((x: any) => <li key={x.id}><Link to={`/dashboard/tickets/${x.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-azur-50/50"><div className="min-w-0 flex-1"><p className="truncate font-semibold text-encre-900">{x.subject}</p><p className="text-xs text-encre-500">{f.ago(x.created_at)}</p></div><StatusPill value={x.status} /></Link></li>)}</ul>
                )}
              </Card>
            </div>
            {due.length > 0 && (
              <Card title={t("Factures en attente de règlement", "Invoices awaiting payment")} actions={<Link to="/dashboard/billing" className="text-sm font-semibold text-azur-700 hover:underline">{t("Facturation", "Billing")}</Link>}>
                <ul className="divide-y divide-trait">{due.map((i: any) => <li key={i.id} className="flex items-center justify-between gap-4 py-3"><div><p className="font-semibold text-encre-900">{i.number}</p><p className="text-xs text-encre-500">{t("Échéance", "Due")} {f.date(i.due_date)}</p></div><div className="flex items-center gap-3"><span className="font-semibold text-encre-900">{f.money(i.amount)}</span><StatusPill value={i.status} /></div></li>)}</ul>
              </Card>
            )}
          </div>
        );
      }}</Async>
    </>
  );
}
