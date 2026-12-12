import type { RouteObject } from "react-router-dom";
import { Navigate, useParams } from "react-router-dom";
import SiteLayout from "@/site/SiteLayout";
import SiteHome from "@/site/pages/Home";
import SiteServices from "@/site/pages/Services";
import SiteServiceDetail from "@/site/pages/ServiceDetail";
import SiteSolutions from "@/site/pages/Solutions";
import SitePricing from "@/site/pages/Pricing";
import { RealisationsList, RealisationDetail } from "@/site/pages/Realisations";
import SiteAbout from "@/site/pages/About";
import SiteCareers from "@/site/pages/Careers";
import SiteContact from "@/site/pages/Contact";
import SiteQuote from "@/site/pages/Quote";
import SiteResources from "@/site/pages/Resources";
import SiteLegal from "@/site/pages/Legal";
import RiskMap from "@/site/pages/RiskMap";
import RiskAssessment from "@/site/pages/RiskAssessment";
import RiskResult from "@/site/pages/RiskResult";
import RiskMethodology from "@/site/pages/RiskMethodology";
import SiteNotFound from "@/site/pages/NotFound";
import Login from "@/pages/auth/login/page";
import Register from "@/pages/auth/register/page";
import ForgotPassword from "@/pages/auth/forgot-password/page";
import ResetPassword from "@/pages/auth/reset-password/page";
import { PortalLayout, AdminLayout, OsLayout, PortalGate } from "@/app/layouts";
import PortalOverview from "@/app/pages/portal/Overview";
import { PortalProjects, PortalProjectDetail } from "@/app/pages/portal/Projects";
import { PortalTickets, PortalTicketDetail } from "@/app/pages/portal/Support";
import PortalBilling from "@/app/pages/portal/Billing";
import { PortalDocuments, PortalHelp, PortalNotifications, PortalProfile } from "@/app/pages/portal/Misc";
import AdminOverview from "@/app/pages/admin/Overview";
import AdminLeads from "@/app/pages/admin/Leads";
import { AdminClients, AdminClientDetail } from "@/app/pages/admin/Clients";
import { AdminProjects, AdminProjectDetail } from "@/app/pages/admin/Projects";
import AdminInvoices from "@/app/pages/admin/Invoices";
import { AdminTickets, AdminTicketDetail } from "@/app/pages/admin/Tickets";
import AdminPortfolio from "@/app/pages/admin/Portfolio";
import AdminRevenue from "@/app/pages/admin/Revenue";
import AdminReports from "@/app/pages/admin/Reports";
import AdminRiskAssessments from "@/app/pages/admin/RiskAssessments";
import AdminNewsletter from "@/app/pages/admin/Newsletter";
import AdminCommunications from "@/app/pages/admin/Communications";
import AdminTeam from "@/app/pages/admin/Team";
import AdminAudit from "@/app/pages/admin/Audit";
import AdminSettings from "@/app/pages/admin/Settings";
import { AdminNotifications, AdminProfile } from "@/app/pages/admin/Misc";
import OsHome from "@/app/pages/os/Home";
import OsMessages from "@/app/pages/os/Messages";
import OsTasks from "@/app/pages/os/Tasks";
import OsAgenda from "@/app/pages/os/Agenda";
import OsTime from "@/app/pages/os/Time";
import OsAttendance from "@/app/pages/os/Attendance";
import OsLeave from "@/app/pages/os/Leave";
import OsDirectory from "@/app/pages/os/Directory";
import OsCrm from "@/app/pages/os/Crm";
import OsFinance from "@/app/pages/os/Finance";
import OsReports from "@/app/pages/os/Reports";
import OsDev from "@/app/pages/os/Dev";
import OsInfra from "@/app/pages/os/Infra";
import OsIncidents from "@/app/pages/os/Incidents";
import { OsDocs, OsDocDetail } from "@/app/pages/os/Docs";
import OsSecurity from "@/app/pages/os/Security";
import OsSettings from "@/app/pages/os/Settings";
import ProtectedRoute from "@/layouts/ProtectedRoute";

function LegacyDetail({ prefix = "" }: { prefix?: string }) {
  const { id } = useParams();
  return <Navigate to={`/realisations/${prefix}${id}`} replace />;
}

const routes: RouteObject[] = [
  // Site public (nouvelle charte claire, FR / EN)
  {
    element: <SiteLayout />,
    children: [
      { path: "/", element: <SiteHome /> },
      { path: "/services", element: <SiteServices /> },
      { path: "/services/:slug", element: <SiteServiceDetail /> },
      { path: "/solutions", element: <SiteSolutions /> },
      { path: "/tarifs", element: <SitePricing /> },
      { path: "/realisations", element: <RealisationsList /> },
      { path: "/realisations/:id", element: <RealisationDetail /> },
      { path: "/a-propos", element: <SiteAbout /> },
      { path: "/carrieres", element: <SiteCareers /> },
      { path: "/contact", element: <SiteContact /> },
      { path: "/devis", element: <SiteQuote /> },
      { path: "/ressources", element: <SiteResources /> },
      { path: "/cartographie", element: <RiskMap /> },
      { path: "/cartographie/evaluation", element: <RiskAssessment /> },
      { path: "/cartographie/resultat/:id", element: <RiskResult /> },
      { path: "/cartographie/methodologie", element: <RiskMethodology /> },
      { path: "/mentions-legales", element: <SiteLegal kind="mentions" /> },
      { path: "/confidentialite", element: <SiteLegal kind="privacy" /> },
      { path: "/conditions", element: <SiteLegal kind="terms" /> },
      { path: "*", element: <SiteNotFound /> },
    ],
  },
  // Anciennes adresses
  { path: "/about", element: <Navigate to="/a-propos" replace /> },
  { path: "/pricing", element: <Navigate to="/tarifs" replace /> },
  { path: "/portfolio", element: <Navigate to="/realisations" replace /> },
  { path: "/portfolio/:id", element: <LegacyDetail /> },
  { path: "/projects", element: <Navigate to="/realisations" replace /> },
  { path: "/projects/:id", element: <LegacyDetail prefix="project-" /> },

  // Auth
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },

  // Portail client
  {
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><PortalLayout /></ProtectedRoute>,
    children: [{
      element: <PortalGate />,
      children: [
        { path: "/dashboard", element: <PortalOverview /> },
        { path: "/dashboard/projects", element: <PortalProjects /> },
        { path: "/dashboard/projects/:id", element: <PortalProjectDetail /> },
        { path: "/dashboard/documents", element: <PortalDocuments /> },
        { path: "/dashboard/tickets", element: <PortalTickets /> },
        { path: "/dashboard/tickets/:id", element: <PortalTicketDetail /> },
        { path: "/dashboard/billing", element: <PortalBilling /> },
        { path: "/dashboard/help", element: <PortalHelp /> },
        { path: "/dashboard/notifications", element: <PortalNotifications /> },
        { path: "/dashboard/profile", element: <PortalProfile /> },
      ],
    }],
  },

  // Administration
  {
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminLayout /></ProtectedRoute>,
    children: [
      { path: "/admin", element: <AdminOverview /> },
      { path: "/admin/revenue", element: <AdminRevenue /> },
      { path: "/admin/reports", element: <AdminReports /> },
      { path: "/admin/leads", element: <AdminLeads /> },
      { path: "/admin/clients", element: <AdminClients /> },
      { path: "/admin/clients/:id", element: <AdminClientDetail /> },
      { path: "/admin/projects", element: <AdminProjects /> },
      { path: "/admin/projects/:id", element: <AdminProjectDetail /> },
      { path: "/admin/tickets", element: <AdminTickets /> },
      { path: "/admin/tickets/:id", element: <AdminTicketDetail /> },
      { path: "/admin/invoices", element: <AdminInvoices /> },
      { path: "/admin/portfolio", element: <AdminPortfolio /> },
      { path: "/admin/risk-assessments", element: <AdminRiskAssessments /> },
      { path: "/admin/newsletter", element: <AdminNewsletter /> },
      { path: "/admin/communications", element: <AdminCommunications /> },
      { path: "/admin/notifications", element: <AdminNotifications /> },
      { path: "/admin/profile", element: <AdminProfile /> },
      { path: "/admin/team", element: <ProtectedRoute allowedRoles={["admin"]}><AdminTeam /></ProtectedRoute> },
      { path: "/admin/audit", element: <ProtectedRoute allowedRoles={["admin"]}><AdminAudit /></ProtectedRoute> },
      { path: "/admin/settings", element: <ProtectedRoute allowedRoles={["admin"]}><AdminSettings /></ProtectedRoute> },
    ],
  },

  // SCHEMACKOZO OS
  {
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><OsLayout /></ProtectedRoute>,
    children: [
      { path: "/os", element: <OsHome /> },
      { path: "/os/messages", element: <OsMessages /> },
      { path: "/os/taches", element: <OsTasks /> },
      { path: "/os/projets", element: <AdminProjects base="/os/projets" /> },
      { path: "/os/projets/:id", element: <AdminProjectDetail base="/os/projets" back="/os/projets" /> },
      { path: "/os/agenda", element: <OsAgenda /> },
      { path: "/os/temps", element: <OsTime /> },
      { path: "/os/presences", element: <OsAttendance /> },
      { path: "/os/conges", element: <OsLeave /> },
      { path: "/os/equipe", element: <OsDirectory /> },
      { path: "/os/crm", element: <OsCrm /> },
      { path: "/os/finance", element: <OsFinance /> },
      { path: "/os/rapports", element: <OsReports /> },
      { path: "/os/dev", element: <OsDev /> },
      { path: "/os/infra", element: <OsInfra /> },
      { path: "/os/incidents", element: <OsIncidents /> },
      { path: "/os/docs", element: <OsDocs /> },
      { path: "/os/docs/:id", element: <OsDocDetail /> },
      { path: "/os/securite", element: <OsSecurity /> },
      { path: "/os/parametres", element: <OsSettings /> },
    ],
  },
  { path: "/os/*", element: <Navigate to="/os" replace /> },
];

export default routes;
