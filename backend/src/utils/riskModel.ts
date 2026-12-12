/**
 * Modèle de cartographie des risques (pédagogique, indicatif).
 * Source unique : le frontend récupère le catalogue et le questionnaire via l'API.
 * Échelles : probabilité 1-5, impact 1-5, criticité = probabilité x impact (1-25).
 */
export type Bi = { fr: string; en: string };

export type RiskCategory = "cyber" | "fraude" | "infra" | "conformite" | "humain" | "projet";
export type Domain = "profil" | "actifs" | "paiements" | "infra" | "acces" | "equipes" | "continuite" | "conformite";

export interface Risk {
  id: string;
  category: RiskCategory;
  title: Bi;
  probability: number;
  impact: number;
  residualProbability: number;
  residualImpact: number;
  scenario: Bi;
  indicators: Bi[];
  mitigations: Bi[];
  sectors: string[]; // vide = tous les secteurs
  service: string; // slug de service associé
}

const b = (fr: string, en: string): Bi => ({ fr, en });

export const RISKS: Risk[] = [
  {
    id: "R-01", category: "cyber", title: b("Hameçonnage du personnel", "Staff phishing"),
    probability: 4, impact: 3, residualProbability: 2, residualImpact: 3,
    scenario: b("Un employé clique sur un faux message de la direction et saisit ses identifiants ; l'attaquant accède à la messagerie.", "An employee clicks a fake message from management and enters credentials; the attacker gains mailbox access."),
    indicators: [b("Taux de clic aux simulations", "Click rate in simulations"), b("Signalements de messages suspects", "Suspicious message reports")],
    mitigations: [b("Sensibilisation trimestrielle avec simulations", "Quarterly awareness with simulations"), b("Double authentification obligatoire", "Mandatory two-factor authentication"), b("Filtrage des e-mails et des liens", "Email and link filtering")],
    sectors: [], service: "cybersecurite-audit",
  },
  {
    id: "R-02", category: "fraude", title: b("Fraude par échange de carte SIM et paiement mobile", "SIM swap and mobile money fraud"),
    probability: 4, impact: 4, residualProbability: 3, residualImpact: 3,
    scenario: b("Un fraudeur obtient un duplicata de carte SIM, reçoit les codes de validation et vide un compte de paiement mobile.", "A fraudster obtains a SIM duplicate, receives validation codes and drains a mobile money account."),
    indicators: [b("Changements de SIM suivis de retraits", "SIM changes followed by withdrawals"), b("Réclamations de clients", "Customer complaints")],
    mitigations: [b("Délai de sécurité après changement de SIM", "Cooling-off period after SIM change"), b("Seuils et alertes sur opérations inhabituelles", "Limits and alerts on unusual operations"), b("Authentification au-delà du SMS", "Authentication beyond SMS")],
    sectors: ["fintech", "banque", "telecom", "commerce"], service: "cybersecurite-audit",
  },
  {
    id: "R-03", category: "cyber", title: b("Rançongiciel", "Ransomware"),
    probability: 3, impact: 5, residualProbability: 2, residualImpact: 4,
    scenario: b("Un poste infecté chiffre les fichiers partagés et les serveurs ; l'activité s'arrête et une rançon est exigée.", "An infected workstation encrypts shared files and servers; operations stop and a ransom is demanded."),
    indicators: [b("Postes non corrigés", "Unpatched workstations"), b("Sauvegardes hors ligne à jour", "Up-to-date offline backups")],
    mitigations: [b("Sauvegardes isolées et testées", "Isolated, tested backups"), b("Mises à jour et antivirus gérés", "Managed updates and antivirus"), b("Segmentation du réseau", "Network segmentation")],
    sectors: [], service: "cloud-infogerance",
  },
  {
    id: "R-04", category: "conformite", title: b("Fuite de données clients", "Customer data leak"),
    probability: 3, impact: 4, residualProbability: 2, residualImpact: 3,
    scenario: b("Une base de données mal protégée est exposée ; des informations personnelles de clients sont publiées.", "A poorly protected database is exposed; personal customer information is published."),
    indicators: [b("Bases accessibles depuis Internet", "Databases reachable from the internet"), b("Accès aux données personnelles journalisés", "Personal data access logged")],
    mitigations: [b("Chiffrement des données sensibles", "Encryption of sensitive data"), b("Principe du moindre privilège", "Least-privilege principle"), b("Journalisation et revues d'accès", "Logging and access reviews")],
    sectors: [], service: "cybersecurite-audit",
  },
  {
    id: "R-05", category: "infra", title: b("Indisponibilité de l'hébergement", "Hosting outage"),
    probability: 3, impact: 3, residualProbability: 2, residualImpact: 2,
    scenario: b("Le serveur unique tombe en panne ; le site et les services en ligne sont inaccessibles plusieurs heures.", "The single server fails; the site and online services are unreachable for hours."),
    indicators: [b("Disponibilité mensuelle", "Monthly availability"), b("Temps de rétablissement", "Recovery time")],
    mitigations: [b("Supervision et alertes", "Monitoring and alerts"), b("Redondance des composants critiques", "Redundancy of critical components"), b("Plan de reprise documenté", "Documented recovery plan")],
    sectors: [], service: "cloud-infogerance",
  },
  {
    id: "R-06", category: "cyber", title: b("Compte administrateur compromis", "Compromised administrator account"),
    probability: 2, impact: 5, residualProbability: 1, residualImpact: 5,
    scenario: b("Un mot de passe administrateur réutilisé est volé ; l'attaquant prend le contrôle des systèmes.", "A reused administrator password is stolen; the attacker takes control of systems."),
    indicators: [b("Comptes administrateurs sans double authentification", "Admin accounts without two-factor"), b("Connexions hors horaires", "Out-of-hours logins")],
    mitigations: [b("Double authentification obligatoire", "Mandatory two-factor authentication"), b("Comptes administrateurs nominatifs", "Named administrator accounts"), b("Coffre-fort de mots de passe", "Password vault")],
    sectors: [], service: "cybersecurite-audit",
  },
  {
    id: "R-07", category: "projet", title: b("Dépendance à un fournisseur unique", "Single-supplier dependency"),
    probability: 3, impact: 3, residualProbability: 2, residualImpact: 2,
    scenario: b("Un prestataire clé cesse son activité ou change ses conditions ; l'organisation ne peut plus faire évoluer son système.", "A key vendor stops trading or changes terms; the organization can no longer evolve its system."),
    indicators: [b("Part du budget chez un seul fournisseur", "Share of budget with one vendor"), b("Documentation disponible", "Documentation available")],
    mitigations: [b("Clauses de réversibilité", "Reversibility clauses"), b("Code source et documentation remis", "Source code and documentation delivered"), b("Veille sur la santé des fournisseurs", "Vendor health monitoring")],
    sectors: [], service: "conseil-integration",
  },
  {
    id: "R-08", category: "conformite", title: b("Non-conformité à la protection des données", "Data protection non-compliance"),
    probability: 3, impact: 3, residualProbability: 2, residualImpact: 3,
    scenario: b("L'organisation collecte des données personnelles sans base légale ni information claire des personnes.", "The organization collects personal data without a legal basis or clear notice to individuals."),
    indicators: [b("Registre des traitements à jour", "Up-to-date processing register"), b("Demandes d'accès traitées dans les délais", "Access requests handled on time")],
    mitigations: [b("Registre des traitements", "Processing register"), b("Mentions d'information et consentement", "Privacy notices and consent"), b("Désignation d'un responsable", "Appointing an owner")],
    sectors: [], service: "conseil-integration",
  },
  {
    id: "R-09", category: "infra", title: b("Sauvegardes jamais testées", "Backups never tested"),
    probability: 4, impact: 4, residualProbability: 2, residualImpact: 3,
    scenario: b("Après un incident, la restauration échoue car les sauvegardes sont incomplètes ou illisibles.", "After an incident, restoration fails because backups are incomplete or unreadable."),
    indicators: [b("Dernier test de restauration", "Last restore test"), b("Couverture des sauvegardes", "Backup coverage")],
    mitigations: [b("Test de restauration trimestriel", "Quarterly restore test"), b("Copie hors site", "Off-site copy"), b("Alerte en cas d'échec", "Failure alerting")],
    sectors: [], service: "cloud-infogerance",
  },
  {
    id: "R-10", category: "projet", title: b("Dérive de calendrier et de budget d'un projet", "Project schedule and budget drift"),
    probability: 4, impact: 2, residualProbability: 2, residualImpact: 2,
    scenario: b("Le périmètre évolue sans arbitrage ; le projet dépasse son budget et son délai.", "Scope changes without arbitration; the project exceeds budget and deadline."),
    indicators: [b("Écart de planning", "Schedule variance"), b("Demandes de changement non chiffrées", "Unpriced change requests")],
    mitigations: [b("Cadrage et jalons validés", "Validated scoping and milestones"), b("Gestion des changements chiffrée", "Priced change management"), b("Démonstrations régulières", "Regular demos")],
    sectors: [], service: "conseil-integration",
  },
  {
    id: "R-11", category: "cyber", title: b("Faille d'API non corrigée", "Unpatched API flaw"),
    probability: 4, impact: 4, residualProbability: 2, residualImpact: 3,
    scenario: b("Une API expose des données sans contrôle d'accès suffisant ; un tiers les extrait en masse.", "An API exposes data without sufficient access control; a third party extracts it in bulk."),
    indicators: [b("Dépendances vulnérables", "Vulnerable dependencies"), b("Tests de sécurité automatisés", "Automated security tests")],
    mitigations: [b("Revue de sécurité des API (OWASP)", "API security review (OWASP)"), b("Limitation de débit et authentification", "Rate limiting and authentication"), b("Mises à jour régulières", "Regular updates")],
    sectors: ["fintech", "banque", "commerce", "telecom"], service: "developpement-web",
  },
  {
    id: "R-12", category: "humain", title: b("Départ d'un collaborateur clé", "Departure of a key employee"),
    probability: 2, impact: 3, residualProbability: 2, residualImpact: 2,
    scenario: b("Un expert quitte l'organisation et emporte des connaissances non documentées.", "An expert leaves and takes undocumented knowledge with them."),
    indicators: [b("Procédures documentées", "Documented procedures"), b("Rôles sans suppléant", "Roles without backup")],
    mitigations: [b("Documentation et base de connaissances", "Documentation and knowledge base"), b("Binômes sur les rôles critiques", "Pairing on critical roles"), b("Transfert structuré", "Structured handover")],
    sectors: [], service: "conseil-integration",
  },
  {
    id: "R-13", category: "infra", title: b("Coupures d'électricité et de connexion", "Power and connectivity outages"),
    probability: 5, impact: 3, residualProbability: 3, residualImpact: 2,
    scenario: b("Des coupures répétées interrompent les opérations et corrompent des transactions en cours.", "Repeated outages interrupt operations and corrupt in-flight transactions."),
    indicators: [b("Heures d'interruption par mois", "Outage hours per month"), b("Autonomie de secours", "Backup autonomy")],
    mitigations: [b("Onduleurs et énergie de secours", "UPS and backup power"), b("Double connexion", "Dual connectivity"), b("Mode hors ligne dans les applications", "Offline mode in applications")],
    sectors: [], service: "cloud-infogerance",
  },
];

export interface Question {
  id: string;
  domain: Domain;
  text: Bi;
  help: Bi;
  risks: string[]; // risques que cette mesure réduit
}

export const DOMAINS: { id: Domain; label: Bi }[] = [
  { id: "profil", label: b("Profil", "Profile") },
  { id: "actifs", label: b("Actifs essentiels", "Key assets") },
  { id: "paiements", label: b("Paiements et données", "Payments and data") },
  { id: "infra", label: b("Infrastructure", "Infrastructure") },
  { id: "acces", label: b("Accès et identités", "Access and identity") },
  { id: "equipes", label: b("Équipes et sensibilisation", "Teams and awareness") },
  { id: "continuite", label: b("Continuité et sauvegardes", "Continuity and backups") },
  { id: "conformite", label: b("Conformité", "Compliance") },
];

export const ANSWER_LABELS: Bi[] = [b("Pas du tout", "Not at all"), b("Partiellement", "Partially"), b("En grande partie", "Mostly"), b("Entièrement", "Fully")];

export const QUESTIONS: Question[] = [
  { id: "q01", domain: "profil", text: b("Votre organisation tient-elle une liste de ses systèmes et applications critiques ?", "Does your organization keep a list of its critical systems and applications?"), help: b("Un inventaire à jour permet de savoir quoi protéger en priorité.", "An up-to-date inventory shows what to protect first."), risks: ["R-05", "R-07"] },
  { id: "q02", domain: "profil", text: b("Un responsable est-il désigné pour la sécurité numérique ?", "Is someone designated as responsible for digital security?"), help: b("Même à temps partiel, un référent clarifie les décisions.", "Even part-time, an owner clarifies decisions."), risks: ["R-08", "R-12"] },
  { id: "q03", domain: "actifs", text: b("Savez-vous où sont stockées vos données les plus sensibles ?", "Do you know where your most sensitive data is stored?"), help: b("Clients, finances, ressources humaines, secrets techniques.", "Customers, finance, HR, technical secrets."), risks: ["R-04", "R-08"] },
  { id: "q04", domain: "actifs", text: b("Les données sensibles sont-elles chiffrées ?", "Is sensitive data encrypted?"), help: b("Au repos et en transit.", "At rest and in transit."), risks: ["R-04", "R-03"] },
  { id: "q05", domain: "paiements", text: b("Les opérations de paiement sont-elles protégées au-delà du simple SMS ?", "Are payment operations protected beyond a simple SMS?"), help: b("Applications d'authentification, seuils, alertes.", "Authenticator apps, limits, alerts."), risks: ["R-02"] },
  { id: "q06", domain: "paiements", text: b("Des alertes signalent-elles les opérations inhabituelles ?", "Do alerts flag unusual operations?"), help: b("Montants, horaires, changements de SIM ou d'appareil.", "Amounts, hours, SIM or device changes."), risks: ["R-02", "R-11"] },
  { id: "q07", domain: "infra", text: b("Vos serveurs et services sont-ils supervisés avec alertes ?", "Are your servers and services monitored with alerts?"), help: b("Quelqu'un est prévenu avant les clients.", "Someone is warned before customers."), risks: ["R-05", "R-13"] },
  { id: "q08", domain: "infra", text: b("Les mises à jour de sécurité sont-elles appliquées régulièrement ?", "Are security updates applied regularly?"), help: b("Systèmes, applications, dépendances.", "Systems, applications, dependencies."), risks: ["R-03", "R-11"] },
  { id: "q09", domain: "acces", text: b("La double authentification est-elle obligatoire pour les comptes sensibles ?", "Is two-factor authentication mandatory for sensitive accounts?"), help: b("Administrateurs, messagerie, finances.", "Administrators, email, finance."), risks: ["R-01", "R-06"] },
  { id: "q10", domain: "acces", text: b("Les accès sont-ils revus quand une personne change de poste ou part ?", "Are access rights reviewed when someone changes role or leaves?"), help: b("Principe du moindre privilège.", "Least-privilege principle."), risks: ["R-04", "R-06", "R-12"] },
  { id: "q11", domain: "equipes", text: b("Vos équipes sont-elles sensibilisées au hameçonnage ?", "Are your teams trained against phishing?"), help: b("Formations ou simulations régulières.", "Regular training or simulations."), risks: ["R-01", "R-03"] },
  { id: "q12", domain: "equipes", text: b("Les procédures clés sont-elles documentées et partagées ?", "Are key procedures documented and shared?"), help: b("Pour ne pas dépendre d'une seule personne.", "So you do not depend on one person."), risks: ["R-12", "R-10"] },
  { id: "q13", domain: "continuite", text: b("Vos sauvegardes sont-elles automatiques et conservées hors site ?", "Are your backups automatic and kept off site?"), help: b("Une copie isolée résiste au rançongiciel.", "An isolated copy survives ransomware."), risks: ["R-03", "R-09"] },
  { id: "q14", domain: "continuite", text: b("Avez-vous déjà testé une restauration complète ?", "Have you ever tested a full restore?"), help: b("Une sauvegarde non testée n'est pas une garantie.", "An untested backup is not a guarantee."), risks: ["R-09", "R-05"] },
  { id: "q15", domain: "conformite", text: b("Tenez-vous un registre des données personnelles que vous traitez ?", "Do you keep a register of the personal data you process?"), help: b("Finalités, durées de conservation, destinataires.", "Purposes, retention periods, recipients."), risks: ["R-08", "R-04"] },
  { id: "q16", domain: "conformite", text: b("Vos contrats prévoient-ils la réversibilité et la remise de la documentation ?", "Do your contracts provide for reversibility and delivery of documentation?"), help: b("Pour pouvoir changer de prestataire.", "So you can change provider."), risks: ["R-07", "R-10"] },
];

export const SECTOR_IDS = ["banque", "fintech", "telecom", "public", "education", "sante", "commerce", "industrie"] as const;

export function levelOf(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score <= 3) return 1;
  if (score <= 6) return 2;
  if (score <= 10) return 3;
  if (score <= 16) return 4;
  return 5;
}

export const LEVEL_LABELS: Bi[] = [
  b("Très faible", "Very low"), b("Faible", "Low"), b("Modéré", "Moderate"), b("Élevé", "High"), b("Critique", "Critical"),
];

export function maturityLabel(score: number): Bi {
  if (score >= 80) return b("Solide", "Solid");
  if (score >= 60) return b("Modéré", "Moderate");
  if (score >= 35) return b("Fragile", "Fragile");
  return b("Insuffisant", "Insufficient");
}

export interface AssessmentInput {
  sector: string;
  answers: Record<string, number>;
}

export interface AssessmentResult {
  globalScore: number;
  maturity: Bi;
  domains: { id: Domain; label: Bi; score: number }[];
  risks: {
    id: string; category: RiskCategory; title: Bi; probability: number; impact: number;
    criticality: number; level: number; baseCriticality: number; mitigations: Bi[]; service: string;
  }[];
  plan: { horizon: "30j" | "90j" | "12m"; riskId: string; title: Bi; action: Bi }[];
}

/** Calcule un résultat personnalisé à partir des réponses (valeurs 0 à 3). */
export function assess(input: AssessmentInput): AssessmentResult {
  const answered = QUESTIONS.filter((q) => typeof input.answers[q.id] === "number");

  const domains = DOMAINS.map((d) => {
    const qs = answered.filter((q) => q.domain === d.id);
    const score = qs.length ? Math.round((qs.reduce((s, q) => s + input.answers[q.id], 0) / (qs.length * 3)) * 100) : 0;
    return { id: d.id, label: d.label, score };
  }).filter((d) => answered.some((q) => q.domain === d.id));

  const globalScore = answered.length
    ? Math.round((answered.reduce((s, q) => s + input.answers[q.id], 0) / (answered.length * 3)) * 100)
    : 0;

  const relevant = RISKS.filter((r) => r.sectors.length === 0 || r.sectors.includes(input.sector));
  const risks = relevant.map((r) => {
    const qs = answered.filter((q) => q.risks.includes(r.id));
    const eff = qs.length ? qs.reduce((s, q) => s + input.answers[q.id] / 3, 0) / qs.length : 0;
    const base = r.probability * r.impact;
    // Plus les mesures sont en place, plus la probabilité baisse (jusqu'à 60 %), l'impact reste celui du risque.
    const p = Math.max(1, Math.round(r.probability * (1 - 0.6 * eff)));
    const criticality = p * r.impact;
    return {
      id: r.id, category: r.category, title: r.title, probability: p, impact: r.impact,
      criticality, level: levelOf(criticality), baseCriticality: base, mitigations: r.mitigations, service: r.service,
    };
  }).sort((a, b2) => b2.criticality - a.criticality);

  const plan = risks.slice(0, 6).map((r) => ({
    horizon: (r.criticality >= 16 ? "30j" : r.criticality >= 9 ? "90j" : "12m") as "30j" | "90j" | "12m",
    riskId: r.id,
    title: r.title,
    action: r.mitigations[0],
  }));

  return { globalScore, maturity: maturityLabel(globalScore), domains, risks, plan };
}
