import type { Bi } from "./lang";

const b = (fr: string, en: string): Bi => ({ fr, en });

/** Real, licensed photographs shipped in /public/images/site (source: Unsplash, see footer credit). */
export const img = (name: string, small = false) => `${import.meta.env.BASE_URL}images/site/${name}${small ? "-sm" : ""}.jpg`;
export const LOGO = `${import.meta.env.BASE_URL}images/logo.jpg`;

export const CONTACT = {
  email: "info@schemackozo.com",
  city: b("Yaoundé, Cameroun", "Yaoundé, Cameroon"),
  hours: b("Lun - Ven, 8h - 18h (WAT)", "Mon - Fri, 8am - 6pm (WAT)"),
  socials: [
    { icon: "ri-linkedin-fill", label: "LinkedIn", href: "https://www.linkedin.com/company/schemackozo/" },
    { icon: "ri-facebook-fill", label: "Facebook", href: "https://www.facebook.com/share/1D6sjS4n7E/?mibextid=wwXIfr" },
    { icon: "ri-tiktok-fill", label: "TikTok", href: "https://www.tiktok.com/@schemackozoo?_r=1&_t=ZG-96rTQe5mrth" },
  ],
};

export interface Service {
  slug: string;
  icon: string;
  image: string;
  title: Bi;
  short: Bi;
  intro: Bi;
  does: Bi[];
  deliverables: Bi[];
  techs: string[];
  price: [number, number] | null;
  faq: { q: Bi; a: Bi }[];
}

export const SERVICES: Service[] = [
  {
    slug: "developpement-web",
    icon: "ri-code-s-slash-line",
    image: "code",
    title: b("Développement web et plateformes", "Web development and platforms"),
    short: b("Sites, portails métier et plateformes qui évoluent avec vos équipes.", "Websites, business portals and platforms that grow with your teams."),
    intro: b(
      "Nous concevons et développons des applications web fiables, rapides et sécurisées : vitrines, portails clients, plateformes de gestion et outils internes.",
      "We design and build reliable, fast and secure web applications: showcase sites, client portals, management platforms and internal tools.",
    ),
    does: [
      b("Cadrage fonctionnel et maquettes validées", "Functional scoping and validated mockups"),
      b("Applications React, API Node.js et bases PostgreSQL", "React applications, Node.js APIs and PostgreSQL databases"),
      b("Espaces clients et tableaux de bord d'administration", "Client spaces and administration dashboards"),
      b("Paiement mobile (Orange Money, MTN MoMo) et cartes", "Mobile money (Orange Money, MTN MoMo) and card payments"),
      b("Tests automatisés et déploiement continu", "Automated tests and continuous deployment"),
      b("Performance, accessibilité et référencement", "Performance, accessibility and SEO"),
    ],
    deliverables: [
      b("Code source documenté", "Documented source code"),
      b("Environnements de recette et de production", "Staging and production environments"),
      b("Documentation et formation de vos équipes", "Documentation and team training"),
    ],
    techs: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
    price: [100000, 500000],
    faq: [
      { q: b("Combien de temps dure un projet ?", "How long does a project take?"), a: b("Un site vitrine prend 3 à 5 semaines, une plateforme métier 2 à 4 mois selon le périmètre. Le planning est validé à la fin du cadrage.", "A showcase site takes 3 to 5 weeks and a business platform 2 to 4 months depending on scope. The schedule is validated at the end of scoping.") },
      { q: b("Le code source nous appartient-il ?", "Do we own the source code?"), a: b("Oui. Le code source et la documentation vous sont remis à la livraison, selon les termes du contrat.", "Yes. The source code and documentation are handed over on delivery, under the contract terms.") },
      { q: b("Assurez-vous la maintenance ?", "Do you provide maintenance?"), a: b("Oui, via un contrat d'accompagnement : corrections, mises à jour de sécurité et évolutions.", "Yes, through a support contract: fixes, security updates and enhancements.") },
    ],
  },
  {
    slug: "applications-mobiles",
    icon: "ri-smartphone-line",
    image: "mobile-work",
    title: b("Applications mobiles Android et iOS", "Android and iOS mobile apps"),
    short: b("Des expériences mobiles adaptées aux usages et aux réseaux locaux.", "Mobile experiences adapted to local usage and networks."),
    intro: b(
      "Applications natives ou multiplateformes pensées pour les contraintes réelles : connexion instable, paiement mobile, usages à une main.",
      "Native or cross-platform apps designed for real-world constraints: unstable connectivity, mobile money, one-handed use.",
    ),
    does: [
      b("Conception d'interface et prototypes interactifs", "Interface design and interactive prototypes"),
      b("Applications Flutter, Kotlin ou Swift selon le besoin", "Flutter, Kotlin or Swift apps depending on need"),
      b("Mode hors ligne et synchronisation", "Offline mode and synchronization"),
      b("Notifications, géolocalisation et paiements", "Notifications, geolocation and payments"),
      b("Publication sur les boutiques d'applications", "Store submission and publication"),
      b("Suivi des plantages et des performances", "Crash and performance monitoring"),
    ],
    deliverables: [
      b("Applications signées prêtes à publier", "Signed apps ready to publish"),
      b("API et back-office associés", "Associated API and back office"),
      b("Guide de publication et de mise à jour", "Release and update guide"),
    ],
    techs: ["Flutter", "Kotlin", "Swift", "Firebase", "PostgreSQL"],
    price: [250000, 500000],
    faq: [
      { q: b("Natif ou multiplateforme ?", "Native or cross-platform?"), a: b("Nous recommandons le multiplateforme pour la majorité des projets, et le natif lorsque les performances ou les capteurs l'exigent.", "We recommend cross-platform for most projects and native when performance or sensors require it.") },
      { q: b("L'application fonctionne-t-elle hors connexion ?", "Does the app work offline?"), a: b("Oui, les parcours essentiels peuvent être conçus pour fonctionner hors ligne puis se synchroniser.", "Yes, essential flows can be designed to work offline and sync later.") },
      { q: b("Qui publie sur les boutiques ?", "Who publishes to the stores?"), a: b("Nous préparons la publication avec vos comptes développeur ; vous gardez la propriété de l'application.", "We prepare the release with your developer accounts; you keep ownership of the app.") },
    ],
  },
  {
    slug: "ia-automatisation",
    icon: "ri-robot-2-line",
    image: "analytics",
    title: b("Intelligence artificielle et automatisation", "Artificial intelligence and automation"),
    short: b("Des processus fluides où les validations restent humaines.", "Smooth processes where approvals stay human."),
    intro: b(
      "Nous automatisons les tâches répétitives et mettons l'IA au service de vos équipes, avec des garde-fous clairs et des décisions validées par des personnes.",
      "We automate repetitive work and put AI at the service of your teams, with clear guardrails and decisions approved by people.",
    ),
    does: [
      b("Cartographie des processus à automatiser", "Mapping of processes to automate"),
      b("Flux automatiques : relances, rapports, intégrations", "Automated flows: reminders, reports, integrations"),
      b("Assistants internes sur vos documents", "Internal assistants over your documents"),
      b("Extraction et classement de documents", "Document extraction and classification"),
      b("Tableaux de bord d'usage et de coûts", "Usage and cost dashboards"),
      b("Politique de données et de confidentialité", "Data and privacy policy"),
    ],
    deliverables: [
      b("Flux documentés et testés", "Documented, tested flows"),
      b("Journal d'exécution et alertes", "Execution log and alerts"),
      b("Règles de validation humaine", "Human approval rules"),
    ],
    techs: ["Python", "Node.js", "PostgreSQL", "REST", "Webhooks"],
    price: [300000, 500000],
    faq: [
      { q: b("L'IA prend-elle des décisions seule ?", "Does the AI decide on its own?"), a: b("Non. Les actions sensibles sont proposées puis validées par une personne autorisée.", "No. Sensitive actions are proposed and then approved by an authorized person.") },
      { q: b("Où sont stockées mes données ?", "Where is my data stored?"), a: b("Selon votre politique : hébergement choisi avec vous, accès limités et journalisés.", "According to your policy: hosting chosen with you, restricted and logged access.") },
      { q: b("Par où commencer ?", "Where should we start?"), a: b("Par un atelier d'une demi-journée pour choisir un premier cas d'usage à fort impact.", "With a half-day workshop to choose a first high-impact use case.") },
    ],
  },
  {
    slug: "cybersecurite-audit",
    icon: "ri-shield-check-line",
    image: "cyber-circuit",
    title: b("Cybersécurité et audit", "Cybersecurity and audit"),
    short: b("Une lecture claire des risques et des mesures adaptées à vos priorités.", "A clear reading of your risks and measures matched to your priorities."),
    intro: b(
      "Nous évaluons vos risques numériques, testons vos applications et vous remettons un plan d'actions priorisé, réaliste et chiffré.",
      "We assess your digital risks, test your applications and hand you a prioritized, realistic and costed action plan.",
    ),
    does: [
      b("Cartographie des risques selon ISO 31000 et ISO 27005", "Risk mapping aligned with ISO 31000 and ISO 27005"),
      b("Audit de sécurité des applications et des API", "Application and API security audit"),
      b("Revue des accès, des sauvegardes et de la continuité", "Review of access, backups and continuity"),
      b("Sensibilisation des équipes au hameçonnage", "Team awareness against phishing"),
      b("Préparation à la conformité et aux certifications", "Compliance and certification readiness"),
      b("Suivi des corrections et réévaluation", "Remediation tracking and reassessment"),
    ],
    deliverables: [
      b("Rapport d'audit et matrice des risques", "Audit report and risk matrix"),
      b("Plan d'actions à 30 jours, 90 jours et 12 mois", "30-day, 90-day and 12-month action plan"),
      b("Restitution à la direction", "Executive debrief"),
    ],
    techs: ["ISO 27001", "ISO 31000", "NIST CSF", "OWASP", "EBIOS RM"],
    price: null,
    faq: [
      { q: b("Êtes-vous certifiés ISO 27001 ?", "Are you ISO 27001 certified?"), a: b("Nous appliquons les référentiels ISO 27001, ISO 31000 et NIST CSF comme cadre de travail. La certification de votre organisation relève d'un organisme accrédité.", "We apply ISO 27001, ISO 31000 and NIST CSF as working frameworks. Certification of your organization is handled by an accredited body.") },
      { q: b("L'auto-évaluation remplace-t-elle un audit ?", "Does the self-assessment replace an audit?"), a: b("Non. Elle donne une première image indicative ; un audit complet vérifie les faits sur le terrain.", "No. It gives an indicative first picture; a full audit verifies facts on the ground.") },
      { q: b("Mes données d'évaluation sont-elles revendues ?", "Is my assessment data resold?"), a: b("Jamais. Elles servent uniquement à produire votre rapport et à vous recontacter si vous le demandez.", "Never. They are used only to produce your report and to contact you if you ask.") },
    ],
  },
  {
    slug: "cloud-infogerance",
    icon: "ri-cloud-line",
    image: "datacenter",
    title: b("Cloud, hébergement et infogérance", "Cloud, hosting and managed IT"),
    short: b("Un hébergement suivi, des sauvegardes testées, une exploitation maîtrisée.", "Monitored hosting, tested backups, controlled operations."),
    intro: b(
      "Nous déployons, surveillons et exploitons vos applications : serveurs, conteneurs, domaines, certificats et sauvegardes.",
      "We deploy, monitor and operate your applications: servers, containers, domains, certificates and backups.",
    ),
    does: [
      b("Serveurs privés virtuels et conteneurs", "Virtual private servers and containers"),
      b("Surveillance, alertes et astreinte", "Monitoring, alerting and on-call"),
      b("Sauvegardes avec tests de restauration", "Backups with restore testing"),
      b("Gestion des domaines et des certificats SSL", "Domain and SSL certificate management"),
      b("Déploiements automatisés avec retour arrière", "Automated deployments with rollback"),
      b("Optimisation des coûts d'hébergement", "Hosting cost optimization"),
    ],
    deliverables: [
      b("Tableau de bord de supervision", "Monitoring dashboard"),
      b("Procédures d'incident", "Incident runbooks"),
      b("Rapport mensuel de disponibilité", "Monthly availability report"),
    ],
    techs: ["Linux", "Docker", "Nginx", "PostgreSQL", "CI/CD"],
    price: [150000, 500000],
    faq: [
      { q: b("Quelle disponibilité garantissez-vous ?", "What availability do you guarantee?"), a: b("L'objectif de disponibilité est défini avec vous dans un accord de niveau de service adapté à votre activité.", "The availability target is defined with you in a service level agreement fitted to your business.") },
      { q: b("Testez-vous vraiment les sauvegardes ?", "Do you really test backups?"), a: b("Oui. Une restauration de test est planifiée et documentée à intervalle régulier.", "Yes. A test restore is scheduled and documented at regular intervals.") },
      { q: b("Pouvons-nous héberger chez un autre fournisseur ?", "Can we host with another provider?"), a: b("Oui, nous travaillons avec le fournisseur de votre choix.", "Yes, we work with the provider of your choice.") },
    ],
  },
  {
    slug: "conseil-integration",
    icon: "ri-team-line",
    image: "meeting",
    title: b("Conseil, intégration et formation", "Consulting, integration and training"),
    short: b("Accompagnement, interopérabilité et transfert de compétences.", "Guidance, interoperability and skills transfer."),
    intro: b(
      "Nous vous aidons à choisir, intégrer et adopter les bons outils, puis à former vos équipes pour qu'elles gagnent en autonomie.",
      "We help you choose, integrate and adopt the right tools, then train your teams so they become autonomous.",
    ),
    does: [
      b("Schéma directeur et feuille de route numérique", "Digital master plan and roadmap"),
      b("Intégration de systèmes existants et d'API tierces", "Integration of existing systems and third-party APIs"),
      b("Choix d'outils et accompagnement au changement", "Tool selection and change management"),
      b("Formations pratiques pour développeurs et métiers", "Hands-on training for developers and business teams"),
      b("Revue de code et d'architecture", "Code and architecture review"),
      b("Documentation et bonnes pratiques", "Documentation and best practices"),
    ],
    deliverables: [
      b("Feuille de route priorisée", "Prioritized roadmap"),
      b("Supports de formation", "Training materials"),
      b("Recommandations d'architecture", "Architecture recommendations"),
    ],
    techs: ["REST", "OAuth", "SQL", "Git", "Agile"],
    price: null,
    faq: [
      { q: b("Formez-vous sur site ?", "Do you train on site?"), a: b("Oui à Yaoundé et à distance ailleurs, en groupe ou en individuel.", "Yes in Yaoundé and remotely elsewhere, in groups or one to one.") },
      { q: b("Intervenez-vous sur des systèmes existants ?", "Do you work on existing systems?"), a: b("Oui. Nous commençons par un audit technique pour choisir entre évolution et refonte.", "Yes. We start with a technical review to choose between evolving and rebuilding.") },
      { q: b("Proposez-vous des formules d'accompagnement ?", "Do you offer support plans?"), a: b("Oui, à la journée ou au forfait mensuel.", "Yes, by the day or on a monthly retainer.") },
    ],
  },
];

export const PLANS = [
  {
    id: "essentiel",
    name: b("Essentiel", "Essential"),
    tagline: b("Lancer une présence solide", "Launch a solid presence"),
    price: [100000, 250000] as [number, number],
    featured: false,
    features: [
      b("Site ou application jusqu'à 8 écrans", "Site or app up to 8 screens"),
      b("Design responsive sur mesure", "Custom responsive design"),
      b("Authentification et espace utilisateur", "Authentication and user space"),
      b("Formulaires reliés à votre messagerie", "Forms linked to your mailbox"),
      b("1 mois d'assistance après livraison", "1 month of post-delivery support"),
    ],
  },
  {
    id: "croissance",
    name: b("Croissance", "Growth"),
    tagline: b("Structurer et automatiser", "Structure and automate"),
    price: [300000, 500000] as [number, number],
    featured: true,
    features: [
      b("Plateforme complète avec administration", "Full platform with administration"),
      b("Paiement mobile et cartes bancaires", "Mobile money and card payments"),
      b("Notifications temps réel et e-mails", "Real-time notifications and emails"),
      b("Déploiement continu et supervision", "Continuous deployment and monitoring"),
      b("3 mois d'assistance prioritaire", "3 months of priority support"),
    ],
  },
  {
    id: "entreprise",
    name: b("Entreprise", "Enterprise"),
    tagline: b("Un système sur mesure", "A tailor-made system"),
    price: null,
    featured: false,
    features: [
      b("Architecture dédiée et intégrations", "Dedicated architecture and integrations"),
      b("Audit de sécurité et cartographie des risques", "Security audit and risk mapping"),
      b("Accord de niveau de service", "Service level agreement"),
      b("Équipe dédiée et formation", "Dedicated team and training"),
      b("Contrat d'accompagnement sur mesure", "Custom support contract"),
    ],
  },
];

export const PROCESS = [
  { icon: "ri-search-eye-line", title: b("Découverte", "Discovery"), text: b("Ateliers, objectifs, contraintes et périmètre validés ensemble.", "Workshops, goals, constraints and scope validated together.") },
  { icon: "ri-pencil-ruler-2-line", title: b("Conception", "Design"), text: b("Parcours, maquettes interactives et architecture technique.", "Journeys, interactive mockups and technical architecture.") },
  { icon: "ri-code-box-line", title: b("Développement", "Development"), text: b("Livraisons par étapes, revues régulières, démonstrations vidéo.", "Staged deliveries, regular reviews, video demos.") },
  { icon: "ri-checkbox-circle-line", title: b("Recette", "Acceptance"), text: b("Tests, correction des écarts, validation par vos équipes.", "Testing, fixing gaps, validation by your teams.") },
  { icon: "ri-rocket-2-line", title: b("Livraison et suivi", "Delivery and follow-up"), text: b("Mise en production, formation, supervision et évolutions.", "Go-live, training, monitoring and enhancements.") },
];

export const FRAMEWORKS = ["ISO 27001", "ISO 31000", "ISO 27005", "NIST CSF", "EBIOS RM", "PCI DSS", "OWASP"];
export const TECHS = [
  { cat: b("Front", "Front"), items: ["React", "TypeScript", "Tailwind CSS", "Vite"] },
  { cat: b("Back", "Back"), items: ["Node.js", "Express", "PostgreSQL", "Redis"] },
  { cat: b("Mobile", "Mobile"), items: ["Flutter", "Kotlin", "Swift", "React Native"] },
  { cat: b("Cloud", "Cloud"), items: ["Docker", "Nginx", "Linux", "CI/CD"] },
  { cat: b("Sécurité", "Security"), items: ["OWASP", "JWT", "OAuth", "TLS"] },
];

export const SECTORS = [
  { id: "banque", icon: "ri-bank-line", label: b("Banque et assurance", "Banking and insurance") },
  { id: "fintech", icon: "ri-smartphone-line", label: b("Fintech et mobile money", "Fintech and mobile money") },
  { id: "telecom", icon: "ri-signal-tower-line", label: b("Télécoms", "Telecoms") },
  { id: "public", icon: "ri-government-line", label: b("Administration", "Public sector") },
  { id: "education", icon: "ri-graduation-cap-line", label: b("Éducation", "Education") },
  { id: "sante", icon: "ri-heart-pulse-line", label: b("Santé", "Healthcare") },
  { id: "commerce", icon: "ri-store-2-line", label: b("Commerce et distribution", "Retail and distribution") },
  { id: "industrie", icon: "ri-factory-line", label: b("Industrie et énergie", "Industry and energy") },
];

export const FAQ_GENERAL = [
  { q: b("Travaillez-vous avec des organisations hors du Cameroun ?", "Do you work with organizations outside Cameroon?"), a: b("Oui. Nous intervenons à distance en Afrique centrale, en Afrique de l'Ouest et en Europe.", "Yes. We work remotely across Central and West Africa and Europe.") },
  { q: b("Comment sont calculés vos tarifs ?", "How are your prices calculated?"), a: b("Selon le périmètre, la complexité et le délai. Les fourchettes affichées sont indicatives ; un devis ferme suit le cadrage.", "Based on scope, complexity and deadline. The ranges shown are indicative; a firm quote follows scoping.") },
  { q: b("Puis-je suivre l'avancement de mon projet ?", "Can I follow my project's progress?"), a: b("Oui, via l'espace client : étapes, livrables, démonstrations vidéo, tickets et facturation.", "Yes, through the client space: stages, deliverables, video demos, tickets and billing.") },
  { q: b("Quels moyens de paiement acceptez-vous ?", "Which payment methods do you accept?"), a: b("Orange Money, MTN MoMo, virement bancaire et carte.", "Orange Money, MTN MoMo, bank transfer and card.") },
];

export const GLOSSARY = [
  { term: b("Actif", "Asset"), def: b("Tout ce qui a de la valeur pour l'organisation : données, systèmes, personnes, réputation.", "Anything of value to the organization: data, systems, people, reputation.") },
  { term: b("Menace", "Threat"), def: b("Cause potentielle d'un incident : attaquant, panne, erreur humaine, catastrophe.", "Potential cause of an incident: attacker, failure, human error, disaster.") },
  { term: b("Vulnérabilité", "Vulnerability"), def: b("Faiblesse qu'une menace peut exploiter.", "A weakness a threat can exploit.") },
  { term: b("Risque inhérent", "Inherent risk"), def: b("Niveau de risque avant toute mesure de maîtrise.", "Risk level before any control is applied.") },
  { term: b("Risque résiduel", "Residual risk"), def: b("Niveau de risque restant après application des mesures.", "Risk level remaining after controls are applied.") },
  { term: b("Appétence au risque", "Risk appetite"), def: b("Niveau de risque qu'une organisation accepte de porter.", "The level of risk an organization is willing to carry.") },
];

export const TESTIMONIALS = [
  {
    quote: b("Une équipe rigoureuse qui explique chaque choix technique et tient ses engagements.", "A rigorous team that explains every technical choice and keeps its commitments."),
    who: b("Témoignage à remplacer par un avis client validé", "Replace with a validated client testimonial"),
  },
];
