import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Container } from "../ui";
import { CONTACT } from "../content";
import PageHero from "./PageHero";

type Kind = "mentions" | "privacy" | "terms";

const DOCS: Record<Kind, { title: { fr: string; en: string }; sections: { h: { fr: string; en: string }; p: { fr: string; en: string } }[] }> = {
  mentions: {
    title: { fr: "Mentions légales", en: "Legal notice" },
    sections: [
      { h: { fr: "Éditeur du site", en: "Site publisher" }, p: { fr: `SCHEMACKOZO, Yaoundé, Cameroun. Contact : ${CONTACT.email}.`, en: `SCHEMACKOZO, Yaoundé, Cameroon. Contact: ${CONTACT.email}.` } },
      { h: { fr: "Directeur de la publication", en: "Publication director" }, p: { fr: "Tama Eugene Legrand, fondateur et PDG.", en: "Tama Eugene Legrand, founder and CEO." } },
      { h: { fr: "Propriété intellectuelle", en: "Intellectual property" }, p: { fr: "Les contenus du site (textes, logos, interfaces) sont protégés. Les photographies proviennent de la bibliothèque Unsplash et restent la propriété de leurs auteurs.", en: "Site content (texts, logos, interfaces) is protected. Photographs come from the Unsplash library and remain their authors' property." } },
      { h: { fr: "Informations à compléter", en: "Information to complete" }, p: { fr: "Forme juridique, numéro d'immatriculation et hébergeur doivent être ajoutés ici par l'entreprise. Ce texte est un modèle à faire valider par un juriste.", en: "Legal form, registration number and host must be added here by the company. This text is a template to be validated by a lawyer." } },
    ],
  },
  privacy: {
    title: { fr: "Politique de confidentialité", en: "Privacy policy" },
    sections: [
      { h: { fr: "Données collectées", en: "Data collected" }, p: { fr: "Formulaires de contact et de devis (nom, e-mail, téléphone, organisation, message), inscription à la lettre d'information (e-mail), auto-évaluation des risques (réponses et, si vous y consentez, vos coordonnées).", en: "Contact and quote forms (name, email, phone, organization, message), newsletter signup (email), risk self-assessment (answers and, if you consent, your contact details)." } },
      { h: { fr: "Finalités", en: "Purposes" }, p: { fr: "Répondre à vos demandes, produire votre rapport de risques, vous envoyer la lettre d'information si vous l'avez demandée. Vos réponses ne sont pas revendues.", en: "Answer your requests, produce your risk report, send you the newsletter if requested. Your answers are not resold." } },
      { h: { fr: "Vos droits", en: "Your rights" }, p: { fr: `Accès, rectification, suppression et opposition en écrivant à ${CONTACT.email}. Désinscription de la lettre à tout moment.`, en: `Access, rectification, deletion and objection by writing to ${CONTACT.email}. Unsubscribe from the newsletter at any time.` } },
      { h: { fr: "Conservation", en: "Retention" }, p: { fr: "Les demandes sont conservées le temps nécessaire à leur traitement et à la relation commerciale. Texte modèle à valider par un juriste.", en: "Requests are kept as long as needed to handle them and for the business relationship. Template text to be validated by a lawyer." } },
    ],
  },
  terms: {
    title: { fr: "Conditions d'utilisation", en: "Terms of use" },
    sections: [
      { h: { fr: "Objet", en: "Purpose" }, p: { fr: "Ces conditions encadrent l'usage du site SCHEMACKOZO et de ses outils en ligne, dont la cartographie des risques.", en: "These terms govern use of the SCHEMACKOZO site and its online tools, including risk mapping." } },
      { h: { fr: "Caractère indicatif des outils", en: "Indicative nature of the tools" }, p: { fr: "La cartographie des risques et l'auto-évaluation sont des outils pédagogiques. Ils ne remplacent pas un audit et ne constituent pas une garantie de conformité ou de sécurité.", en: "Risk mapping and self-assessment are educational tools. They do not replace an audit and are not a guarantee of compliance or security." } },
      { h: { fr: "Responsabilité", en: "Liability" }, p: { fr: "Les informations sont fournies de bonne foi. SCHEMACKOZO ne peut être tenu responsable des décisions prises sur leur seule base. Texte modèle à valider par un juriste.", en: "Information is provided in good faith. SCHEMACKOZO cannot be held liable for decisions made on that basis alone. Template text to be validated by a lawyer." } },
    ],
  },
};

export default function Legal({ kind }: { kind: Kind }) {
  const { tr } = useSite();
  const doc = DOCS[kind];
  usePageMeta(tr(doc.title));
  return (
    <>
      <PageHero crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr(doc.title) }]} title={tr(doc.title)} />
      <section className="py-14"><Container className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Sommaire" className="hidden lg:block"><ul className="sticky top-32 space-y-2 text-sm">{doc.sections.map((s, i) => <li key={i}><a href={`#s${i}`} className="text-encre-500 hover:text-azur-700">{tr(s.h)}</a></li>)}</ul></nav>
        <div className="max-w-3xl space-y-8">{doc.sections.map((s, i) => <section key={i} id={`s${i}`} className="scroll-mt-32"><h2 className="font-manrope text-xl font-extrabold text-encre-900">{tr(s.h)}</h2><p className="mt-2 leading-relaxed text-encre-700">{tr(s.p)}</p></section>)}</div>
      </Container></section>
    </>
  );
}
