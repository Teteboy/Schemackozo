import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import AppShell, { ShellConfig } from "./AppShell";
import { Empty, Spinner, useT } from "./kit";
import { Btn } from "@/site/ui";

const portal: ShellConfig = {
  product: "Espace client", subtitle: { fr: "SCHEMACKOZO", en: "SCHEMACKOZO" }, theme: "light", home: "/dashboard",
  sections: [
    { items: [
      { to: "/dashboard", label: { fr: "Aperçu", en: "Overview" }, icon: "ri-home-5-line", end: true },
      { to: "/dashboard/projects", label: { fr: "Mes projets", en: "My projects" }, icon: "ri-folder-chart-line" },
      { to: "/dashboard/documents", label: { fr: "Documents", en: "Documents" }, icon: "ri-file-text-line" },
    ] },
    { title: { fr: "Support et facturation", en: "Support and billing" }, items: [
      { to: "/dashboard/tickets", label: { fr: "Support", en: "Support" }, icon: "ri-customer-service-2-line" },
      { to: "/dashboard/billing", label: { fr: "Facturation", en: "Billing" }, icon: "ri-bank-card-line" },
      { to: "/dashboard/help", label: { fr: "Centre d'aide", en: "Help center" }, icon: "ri-question-line" },
    ] },
    { title: { fr: "Compte", en: "Account" }, items: [
      { to: "/dashboard/notifications", label: { fr: "Notifications", en: "Notifications" }, icon: "ri-notification-3-line" },
      { to: "/dashboard/profile", label: { fr: "Profil et sécurité", en: "Profile and security" }, icon: "ri-user-settings-line" },
    ] },
  ],
  quick: [
    { label: { fr: "Ouvrir un ticket", en: "Open a ticket" }, icon: "ri-add-circle-line", to: "/dashboard/tickets?new=1" },
    { label: { fr: "Demander un devis", en: "Request a quote" }, icon: "ri-file-add-line", to: "/devis" },
  ],
};

const admin: ShellConfig = {
  product: "Administration", subtitle: { fr: "Back-office", en: "Back office" }, theme: "dark", home: "/admin",
  sections: [
    { title: { fr: "Pilotage", en: "Insights" }, items: [
      { to: "/admin", label: { fr: "Vue d'ensemble", en: "Overview" }, icon: "ri-dashboard-3-line", end: true },
      { to: "/admin/revenue", label: { fr: "Revenus", en: "Revenue" }, icon: "ri-line-chart-line" },
      { to: "/admin/reports", label: { fr: "Rapports", en: "Reports" }, icon: "ri-bar-chart-box-line" },
    ] },
    { title: { fr: "Relation client", en: "Customers" }, items: [
      { to: "/admin/leads", label: { fr: "Prospects", en: "Leads" }, icon: "ri-user-search-line" },
      { to: "/admin/clients", label: { fr: "Clients", en: "Clients" }, icon: "ri-building-line" },
      { to: "/admin/projects", label: { fr: "Projets", en: "Projects" }, icon: "ri-folder-chart-line" },
      { to: "/admin/tickets", label: { fr: "Support", en: "Support" }, icon: "ri-customer-service-2-line" },
      { to: "/admin/invoices", label: { fr: "Factures", en: "Invoices" }, icon: "ri-bill-line" },
    ] },
    { title: { fr: "Site public", en: "Public site" }, items: [
      { to: "/admin/portfolio", label: { fr: "Réalisations", en: "Portfolio" }, icon: "ri-gallery-line" },
      { to: "/admin/risk-assessments", label: { fr: "Évaluations de risques", en: "Risk assessments" }, icon: "ri-radar-line" },
      { to: "/admin/newsletter", label: { fr: "Lettre d'information", en: "Newsletter" }, icon: "ri-mail-send-line" },
      { to: "/admin/communications", label: { fr: "Communications", en: "Communications" }, icon: "ri-megaphone-line" },
    ] },
    { title: { fr: "Organisation", en: "Organization" }, items: [
      { to: "/admin/team", label: { fr: "Équipe et accès", en: "Team and access" }, icon: "ri-team-line", roles: ["admin"] },
      { to: "/admin/audit", label: { fr: "Journal d'audit", en: "Audit log" }, icon: "ri-shield-keyhole-line", roles: ["admin"] },
      { to: "/admin/settings", label: { fr: "Paramètres", en: "Settings" }, icon: "ri-settings-3-line", roles: ["admin"] },
      { to: "/admin/notifications", label: { fr: "Notifications", en: "Notifications" }, icon: "ri-notification-3-line" },
    ] },
  ],
  quick: [
    { label: { fr: "Nouveau client", en: "New client" }, icon: "ri-building-line", to: "/admin/clients?new=1" },
    { label: { fr: "Nouveau projet", en: "New project" }, icon: "ri-folder-add-line", to: "/admin/projects?new=1" },
    { label: { fr: "Nouvelle facture", en: "New invoice" }, icon: "ri-bill-line", to: "/admin/invoices?new=1" },
    { label: { fr: "Nouvelle réalisation", en: "New portfolio item" }, icon: "ri-gallery-upload-line", to: "/admin/portfolio?new=1" },
  ],
};

const os: ShellConfig = {
  product: "SCHEMACKOZO OS", subtitle: { fr: "Espace de travail", en: "Workspace" }, theme: "dark", home: "/os",
  sections: [
    { title: { fr: "Travail", en: "Work" }, items: [
      { to: "/os", label: { fr: "Accueil", en: "Home" }, icon: "ri-home-4-line", end: true },
      { to: "/os/messages", label: { fr: "Messages", en: "Messages" }, icon: "ri-chat-3-line" },
      { to: "/os/taches", label: { fr: "Tâches", en: "Tasks" }, icon: "ri-kanban-view" },
      { to: "/os/projets", label: { fr: "Projets", en: "Projects" }, icon: "ri-folder-chart-line" },
      { to: "/os/agenda", label: { fr: "Agenda", en: "Calendar" }, icon: "ri-calendar-event-line" },
      { to: "/os/temps", label: { fr: "Suivi du temps", en: "Time tracking" }, icon: "ri-timer-line" },
    ] },
    { title: { fr: "Équipe", en: "People" }, items: [
      { to: "/os/presences", label: { fr: "Présences", en: "Attendance" }, icon: "ri-user-follow-line" },
      { to: "/os/conges", label: { fr: "Congés", en: "Leave" }, icon: "ri-sun-line" },
      { to: "/os/equipe", label: { fr: "Annuaire", en: "Directory" }, icon: "ri-team-line" },
    ] },
    { title: { fr: "Activité", en: "Business" }, items: [
      { to: "/os/crm", label: { fr: "CRM", en: "CRM" }, icon: "ri-contacts-book-2-line" },
      { to: "/os/finance", label: { fr: "Finance", en: "Finance" }, icon: "ri-money-dollar-circle-line" },
      { to: "/os/rapports", label: { fr: "Rapports", en: "Reports" }, icon: "ri-bar-chart-box-line" },
    ] },
    { title: { fr: "Ingénierie", en: "Engineering" }, items: [
      { to: "/os/dev", label: { fr: "Dev Studio", en: "Dev Studio" }, icon: "ri-terminal-box-line" },
      { to: "/os/infra", label: { fr: "Infrastructure", en: "Infrastructure" }, icon: "ri-server-line" },
      { to: "/os/incidents", label: { fr: "Incidents", en: "Incidents" }, icon: "ri-alarm-warning-line" },
      { to: "/os/docs", label: { fr: "Connaissances", en: "Knowledge base" }, icon: "ri-book-open-line" },
    ] },
    { title: { fr: "Gouvernance", en: "Governance" }, items: [
      { to: "/os/securite", label: { fr: "Sécurité et audit", en: "Security and audit" }, icon: "ri-shield-keyhole-line" },
      { to: "/os/parametres", label: { fr: "Paramètres", en: "Settings" }, icon: "ri-settings-3-line" },
    ] },
  ],
  quick: [
    { label: { fr: "Nouvelle tâche", en: "New task" }, icon: "ri-add-line", to: "/os/taches?new=1" },
    { label: { fr: "Pointer mon arrivée", en: "Clock in" }, icon: "ri-time-line", to: "/os/presences" },
    { label: { fr: "Poser un congé", en: "Request leave" }, icon: "ri-sun-line", to: "/os/conges?new=1" },
    { label: { fr: "Saisir du temps", en: "Log time" }, icon: "ri-timer-line", to: "/os/temps?new=1" },
    { label: { fr: "Nouvelle dépense", en: "New expense" }, icon: "ri-bank-card-line", to: "/os/finance?new=1" },
  ],
};

export const PortalLayout = () => <AppShell cfg={portal} />;
export const AdminLayout = () => <AppShell cfg={admin} />;
export const OsLayout = () => <AppShell cfg={os} />;

/** Les comptes clients n'ont accès à l'espace qu'une fois un projet activé. */
export function PortalGate() {
  const { user } = useAuth();
  const { t } = useT();
  const [state, setState] = useState<"loading" | "ok" | "pending">(user?.role === "client" ? "loading" : "ok");
  useEffect(() => {
    if (user?.role !== "client") return;
    api.get("/dashboard/client").then(() => setState("ok")).catch((e) => setState(e?.response?.data?.requiresActivation ? "pending" : "ok"));
  }, [user?.role]);
  if (state === "loading") return <Spinner />;
  if (state === "pending") return (
    <div className="mx-auto max-w-xl rounded-2xl border border-trait bg-white py-6 shadow-n1">
      <Empty icon="ri-hourglass-line" title={t("Votre espace est en cours d'activation", "Your space is being activated")}
        text={t("Notre équipe active votre premier projet. Vous recevrez une notification dès que tout est prêt. Pour accélérer les choses, écrivez-nous.", "Our team is activating your first project. You will be notified as soon as everything is ready. To speed things up, write to us.")}
        action={<Btn href="mailto:info@schemackozo.com" variant="primary">info@schemackozo.com</Btn>} />
    </div>
  );
  return <Outlet />;
}
