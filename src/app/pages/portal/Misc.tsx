import { useState } from "react";
import { Link } from "react-router-dom";
import { Accordion } from "@/site/ui";
import { FAQ_GENERAL } from "@/site/content";
import { Card, PageHeader, SearchBox, useFetch, useT, Async, Segmented } from "../../kit";
import { FilesPanel, NotificationsPanel, ProfilePanel } from "../../shared";
import { useSite } from "@/site/lang";

export function PortalDocuments() {
  const { t } = useT();
  const st = useFetch<any[]>("/files");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const rows = (st.data ?? []).filter((r) => (kind === "all" || r.kind === kind) && (!q || `${r.name} ${r.project_title}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title={t("Documents", "Documents")} sub={t("Livrables, maquettes, contrats et documents partagés par notre équipe.", "Deliverables, mock-ups, contracts and documents shared by our team.")} />
      <div className="mb-4 flex flex-wrap items-center gap-3"><SearchBox value={q} onChange={setQ} />
        <Segmented value={kind} onChange={setKind} options={[{ value: "all", label: t("Tous", "All") }, { value: "livrable", label: t("Livrables", "Deliverables") }, { value: "maquette", label: t("Maquettes", "Mock-ups") }, { value: "contrat", label: t("Contrats", "Contracts") }, { value: "document", label: t("Documents", "Documents") }]} /></div>
      <Async state={st}>{() => <FilesPanel rows={rows} reload={st.reload} />}</Async>
    </>
  );
}

export function PortalHelp() {
  const { t } = useT();
  const { tr } = useSite();
  return (
    <>
      <PageHeader title={t("Centre d'aide", "Help center")} sub={t("Réponses rapides et moyens de nous joindre.", "Quick answers and ways to reach us.")} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card title={t("Questions fréquentes", "Frequently asked questions")}><Accordion items={FAQ_GENERAL.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} /></Card>
        <div className="space-y-4">
          <Card title={t("Nous contacter", "Contact us")}>
            <ul className="space-y-3 text-sm"><li className="flex items-center gap-3"><i className="ri-customer-service-2-line text-xl text-azur-600" aria-hidden /><Link to="/dashboard/tickets?new=1" className="font-semibold text-azur-700 hover:underline">{t("Ouvrir un ticket", "Open a ticket")}</Link></li>
              <li className="flex items-center gap-3"><i className="ri-mail-line text-xl text-azur-600" aria-hidden /><a href="mailto:info@schemackozo.com" className="font-semibold text-azur-700 hover:underline">info@schemackozo.com</a></li>
              <li className="flex items-center gap-3"><i className="ri-map-pin-line text-xl text-azur-600" aria-hidden /><span>{t("Yaoundé, Cameroun", "Yaoundé, Cameroon")}</span></li></ul>
          </Card>
          <Card title={t("Délais de réponse", "Response times")}><ul className="space-y-2 text-sm text-encre-700"><li>{t("Urgent : sous 4 h ouvrées", "Urgent: within 4 business hours")}</li><li>{t("Haute : sous 1 jour ouvré", "High: within 1 business day")}</li><li>{t("Normale : sous 2 jours ouvrés", "Normal: within 2 business days")}</li></ul></Card>
        </div>
      </div>
    </>
  );
}

export function PortalNotifications() {
  const { t } = useT();
  return (<><PageHeader title={t("Notifications", "Notifications")} /><NotificationsPanel /></>);
}
export function PortalProfile() {
  const { t } = useT();
  return (<><PageHeader title={t("Profil et sécurité", "Profile and security")} sub={t("Vos informations, votre mot de passe et vos appareils connectés.", "Your information, password and connected devices.")} /><ProfilePanel /></>);
}
