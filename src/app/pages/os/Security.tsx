import { Card, PageHeader, Pill, useT } from "../../kit";
import { useAuth } from "@/context/AuthContext";
import { ProfilePanel } from "../../shared";
import { AuditView } from "../admin/Audit";

export default function OsSecurity() {
  const { t } = useT();
  const { user } = useAuth() as any;
  return (
    <>
      <PageHeader title={t("Sécurité et audit", "Security and audit")} sub={t("Votre compte, vos sessions et le journal d'activité.", "Your account, sessions and the activity log.")} />
      <div className="space-y-8">
        <section aria-labelledby="mysec"><h2 id="mysec" className="mb-3 font-manrope text-lg font-extrabold text-encre-900">{t("Mon compte", "My account")}</h2><ProfilePanel /></section>
        <section aria-labelledby="audit"><h2 id="audit" className="mb-3 font-manrope text-lg font-extrabold text-encre-900">{t("Journal d'audit", "Audit log")}</h2>
          {user?.role === "admin" ? <AuditView /> : <Card><p className="text-sm text-encre-700"><Pill tone="ambre">{t("Réservé", "Restricted")}</Pill> {t("Le journal d'audit est visible par les administrateurs uniquement.", "The audit log is visible to administrators only.")}</p></Card>}</section>
      </div>
    </>
  );
}
