import { PageHeader, useT } from "../../kit";
import { ReportsView } from "../admin/Reports";

export default function OsReports() {
  const { t } = useT();
  return (<><PageHeader title={t("Rapports", "Reports")} sub={t("Finance, projets, support, ventes et charge de travail.", "Finance, projects, support, sales and workload.")} /><ReportsView /></>);
}
