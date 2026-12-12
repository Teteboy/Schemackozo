import { NotificationsPanel, ProfilePanel } from "../../shared";
import { PageHeader, useT } from "../../kit";

export function AdminNotifications() {
  const { t } = useT();
  return (<><PageHeader title="Notifications" sub={t("Activité qui vous concerne.", "Activity that concerns you.")} /><NotificationsPanel /></>);
}
export function AdminProfile() {
  const { t } = useT();
  return (<><PageHeader title={t("Mon profil", "My profile")} /><ProfilePanel /></>);
}
