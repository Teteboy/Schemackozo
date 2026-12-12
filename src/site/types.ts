import type { Bi } from "./lang";

export type RiskCategory = "cyber" | "fraude" | "infra" | "conformite" | "humain" | "projet";

export interface RiskItem {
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
  sectors: string[];
  service: string;
}

export interface QuestionItem {
  id: string;
  domain: string;
  text: Bi;
  help: Bi;
  risks: string[];
}

export interface Questionnaire {
  domains: { id: string; label: Bi }[];
  questions: QuestionItem[];
  answers: Bi[];
  sectors: string[];
}

export interface AssessmentResult {
  globalScore: number;
  maturity: Bi;
  domains: { id: string; label: Bi; score: number }[];
  risks: {
    id: string; category: RiskCategory; title: Bi; probability: number; impact: number;
    criticality: number; level: number; baseCriticality: number; mitigations: Bi[]; service: string;
  }[];
  plan: { horizon: "30j" | "90j" | "12m"; riskId: string; title: Bi; action: Bi }[];
}

export const CATEGORIES: { id: RiskCategory; label: Bi; icon: string }[] = [
  { id: "cyber", label: { fr: "Cybersécurité", en: "Cybersecurity" }, icon: "ri-shield-keyhole-line" },
  { id: "fraude", label: { fr: "Fraude et paiements mobiles", en: "Fraud and mobile payments" }, icon: "ri-bank-card-line" },
  { id: "infra", label: { fr: "Infrastructure et disponibilité", en: "Infrastructure and availability" }, icon: "ri-server-line" },
  { id: "conformite", label: { fr: "Données et conformité", en: "Data and compliance" }, icon: "ri-file-shield-2-line" },
  { id: "humain", label: { fr: "Facteur humain", en: "Human factor" }, icon: "ri-user-heart-line" },
  { id: "projet", label: { fr: "Projet et fournisseurs", en: "Project and suppliers" }, icon: "ri-projector-line" },
];

/** Échelle à 5 niveaux : toujours affichée avec libellé et icône, jamais la couleur seule. */
export const LEVELS = [
  { n: 1, fr: "Très faible", en: "Very low", color: "#1F9D6B", soft: "#DDF3EA", icon: "ri-shield-check-fill" },
  { n: 2, fr: "Faible", en: "Low", color: "#5E9A1E", soft: "#EAF4D8", icon: "ri-shield-fill" },
  { n: 3, fr: "Modéré", en: "Moderate", color: "#A67C00", soft: "#FFF3C4", icon: "ri-error-warning-fill" },
  { n: 4, fr: "Élevé", en: "High", color: "#C4570A", soft: "#FDE5D0", icon: "ri-alert-fill" },
  { n: 5, fr: "Critique", en: "Critical", color: "#D7263D", soft: "#FADADF", icon: "ri-alarm-warning-fill" },
] as const;

export function levelOf(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score <= 3) return 1;
  if (score <= 6) return 2;
  if (score <= 10) return 3;
  if (score <= 16) return 4;
  return 5;
}

export const PROB_LABELS: Bi[] = [
  { fr: "Rare", en: "Rare" }, { fr: "Peu probable", en: "Unlikely" }, { fr: "Possible", en: "Possible" },
  { fr: "Probable", en: "Likely" }, { fr: "Quasi certain", en: "Almost certain" },
];
export const IMPACT_LABELS: Bi[] = [
  { fr: "Négligeable", en: "Negligible" }, { fr: "Mineur", en: "Minor" }, { fr: "Modéré", en: "Moderate" },
  { fr: "Majeur", en: "Major" }, { fr: "Critique", en: "Critical" },
];
