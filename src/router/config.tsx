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
import DashboardOverview from "@/pages/dashboard/overview/page";
import DashboardProjects from "@/pages/dashboard/projects/page";
import DashboardProjectDetail from "@/pages/dashboard/projects/detail/page";
import DashboardTickets from "@/pages/dashboard/tickets/page";
import DashboardBilling from "@/pages/dashboard/billing/page";
import DashboardProfile from "@/pages/dashboard/profile/page";
import AdminOverview from "@/pages/admin/overview/page";
import AdminClients from "@/pages/admin/clients/page";
import AdminProjects from "@/pages/admin/projects/page";
import AdminLeads from "@/pages/admin/leads/page";
import AdminInvoices from "@/pages/admin/invoices/page";
import AdminTeam from "@/pages/admin/team/page";
import AdminPortfolio from "@/pages/admin/portfolio/page";
import AdminTickets from "@/pages/admin/tickets/page";
import AdminSettings from "@/pages/admin/settings/page";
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

  // Client Dashboard
  {
    path: "/dashboard",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardOverview /></ProtectedRoute>,
  },
  {
    path: "/dashboard/projects",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardProjects /></ProtectedRoute>,
  },
  {
    path: "/dashboard/projects/:id",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardProjectDetail /></ProtectedRoute>,
  },
  {
    path: "/dashboard/tickets",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardTickets /></ProtectedRoute>,
  },
  {
    path: "/dashboard/billing",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardBilling /></ProtectedRoute>,
  },
  {
    path: "/dashboard/profile",
    element: <ProtectedRoute allowedRoles={["client", "staff", "admin"]}><DashboardProfile /></ProtectedRoute>,
  },

  // Admin Panel
  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminOverview /></ProtectedRoute>,
  },
  {
    path: "/admin/clients",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminClients /></ProtectedRoute>,
  },
  {
    path: "/admin/projects",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminProjects /></ProtectedRoute>,
  },
  {
    path: "/admin/tickets",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminTickets /></ProtectedRoute>,
  },
  {
    path: "/admin/leads",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminLeads /></ProtectedRoute>,
  },
  {
    path: "/admin/invoices",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminInvoices /></ProtectedRoute>,
  },
  {
    path: "/admin/team",
    element: <ProtectedRoute allowedRoles={["admin"]}><AdminTeam /></ProtectedRoute>,
  },
  {
    path: "/admin/portfolio",
    element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminPortfolio /></ProtectedRoute>,
  },
  {
    path: "/admin/settings",
    element: <ProtectedRoute allowedRoles={["admin"]}><AdminSettings /></ProtectedRoute>,
  },

];

export default routes;
