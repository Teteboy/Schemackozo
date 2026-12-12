import { PageHeader, Card, useT } from "../../kit";
import { useAuth } from "@/context/AuthContext";
import { SettingsEditor } from "../admin/Settings";

export default function OsSettings() {
  const { t } = useT();
  const { user } = useAuth() as any;
  return (
    <>
      <PageHeader title={t("Paramètres de l'espace", "Workspace settings")} sub={t("Horaires, congés et notifications de l'équipe.", "Working hours, leave and team notifications.")} />
      {user?.role !== "admin" && <Card className="mb-4"><p className="text-sm text-encre-700">{t("Lecture seule : seuls les administrateurs peuvent modifier ces paramètres.", "Read-only: only administrators can edit these settings.")}</p></Card>}
      <SettingsEditor sections={["workspace", "notifications"]} readOnly={user?.role !== "admin"} />
    </>
  );
}
