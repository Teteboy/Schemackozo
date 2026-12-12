import type { Request } from "express";

export type Lang = "fr" | "en";

/** Langue demandée par le client (en-tête Accept-Language envoyé par le front). Absente = pas de traduction. */
export const langOf = (req?: Request | { headers?: Record<string, unknown> }): Lang | undefined => {
  const h = String(req?.headers?.["accept-language"] ?? "").toLowerCase();
  if (!h) return undefined;
  return h.startsWith("en") ? "en" : h.startsWith("fr") ? "fr" : undefined;
};

/** [français, anglais]. Les messages d'origine peuvent être écrits dans l'une ou l'autre langue : on retrouve la paire par l'un ou l'autre. */
const PAIRS: Array<[string, string]> = [
  // Authentification
  ["Jeton d'accès requis", "Access token required"],
  ["Administrateur requis", "Administrator required"],
  ["Permissions insuffisantes", "Insufficient permissions"],
  ["Charge d'authentification invalide", "Invalid authentication payload"],
  ["Email ou mot de passe incorrect", "Invalid email or password"],
  ["Mot de passe à usage unique invalide", "Invalid one-time password"],
  ["Jeton d'actualisation invalide ou expiré", "Invalid or expired refresh token"],
  ["Jeton de réinitialisation invalide ou expiré", "Invalid or expired reset token"],
  ["Jeton invalide ou expiré", "Invalid or expired token"],
  ["Jeton d'actualisation requis", "Refresh token required"],
  ["Mot de passe actuel incorrect", "Current password is incorrect"],
  ["Mot de passe à usage unique requis pour la première connexion", "One-time password required for first-time login"],
  ["Votre compte n'est pas encore activé. Contactez l'équipe d'administration pour activer votre projet.", "Your account is not yet activated. Please contact the admin team to activate your project."],
  ["Inscription réussie. Vérifiez votre messagerie pour la confirmation du compte. Sans message sous quelques minutes, consultez vos courriers indésirables.", "Registration successful. Please check your email for account confirmation. If you don't see the email within a few minutes, please check your spam folder."],
  ["Si un compte existe, un e-mail de réinitialisation a été envoyé.", "If an account exists, a reset email has been sent."],
  ["Mot de passe réinitialisé", "Password reset successfully"],
  ["Déconnexion réussie", "Logged out successfully"],
  ["Cette adresse e-mail est déjà enregistrée", "Email already registered"],
  ["Cette adresse e-mail est déjà utilisée", "Email already in use"],
  ["Un utilisateur avec cette adresse e-mail existe déjà", "User with this email already exists"],
  ["Échec de la création de l'utilisateur", "Failed to create user"],
  // Introuvable
  ["Utilisateur introuvable", "User not found"],
  ["Projet introuvable", "Project not found"],
  ["Facture introuvable", "Invoice not found"],
  ["Client introuvable", "Client not found"],
  ["Fiche client introuvable", "Client record not found"],
  ["Ticket introuvable", "Ticket not found"],
  ["Prospect introuvable", "Lead not found"],
  ["Réalisation introuvable", "Portfolio item not found"],
  ["Évaluation introuvable", "Assessment not found"],
  ["Membre de l'équipe introuvable", "Team member not found"],
  ["Canal introuvable", "Channel not found"],
  ["Fichier introuvable", "File not found"],
  ["Section inconnue", "Unknown section"],
  ["Not found", "Introuvable"],
  // Données
  ["Champs obligatoires manquants", "Missing required fields"],
  ["Type de destinataire invalide", "Invalid recipient type"],
  ["Ce numéro de facture existe déjà", "Invoice number already exists"],
  ["Le prospect doit être gagné avant la conversion", "Lead must be won before converting"],
  ["Prospect déjà converti", "Lead already converted"],
  ["Impossible de vérifier l'état du projet", "Failed to verify project status"],
  ["Erreur interne du serveur", "Internal server error"],
  ["Non autorisé", "Unauthorized"],
  ["Accès interdit", "Forbidden"],
  // OS
  ["Adresse non autorisée pour la supervision", "Address not allowed for monitoring"],
  ["Aucun fichier reçu", "No file received"],
  ["Aucun pointage ouvert", "No open time entry"],
  ["Déjà pointé aujourd'hui", "Already clocked in today"],
  ["Impossible de s'écrire à soi-même", "You cannot message yourself"],
  ["La date de fin précède la date de début", "The end date is before the start date"],
  ["Seules les demandes en attente peuvent être annulées", "Only pending requests can be cancelled"],
  ["Seuls les administrateurs publient dans ce canal", "Only administrators can post in this channel"],
  ["Type de fichier non autorisé", "File type not allowed"],
  ["Fichier trop volumineux", "File too large"],
  // Confirmations
  ["Toutes les notifications sont marquées comme lues", "All notifications marked as read"],
  ["Marquée comme lue", "Marked as read"],
  ["Client supprimé", "Client deleted"],
  ["Facture supprimée", "Invoice deleted"],
  ["Prospect supprimé", "Lead deleted"],
  ["Réalisation supprimée", "Portfolio item deleted"],
  ["Projet supprimé", "Project deleted"],
  ["Ticket supprimé", "Ticket deleted"],
  ["Utilisateur supprimé", "User deleted"],
  ["E-mail envoyé", "Email sent successfully"],
  ["Facture envoyée", "Invoice sent successfully"],
  // Notifications créées par le serveur
  ["Paiement reçu", "Payment received"],
  ["Nouvelle tâche assignée", "New task assigned"],
  ["Tâche assignée", "Task assigned"],
  ["Demande de congé", "Leave request"],
  ["Congé approuvé", "Leave approved"],
  ["Congé refusé", "Leave declined"],
  ["Dépense mise à jour", "Expense updated"],
  ["Nouveau document", "New document"],
  // Canaux de discussion créés par défaut
  ["Discussions de toute l'équipe", "Whole-team discussions"],
  ["Annonces officielles", "Official announcements"],
  ["Développement et revues de code", "Development and code reviews"],
  ["Tickets clients et incidents", "Client tickets and incidents"],
];

const FR2EN = new Map<string, string>(PAIRS);
const EN2FR = new Map<string, string>(PAIRS.map(([f, e]) => [e, f]));

/** Modèles à paramètres : [regex FR, rendu EN] et [regex EN, rendu FR]. */
const STATUS_WORDS: Array<[string, string]> = [["approuvée", "approved"], ["approuvé", "approved"], ["refusée", "declined"], ["refusé", "declined"], ["payée", "paid"], ["payé", "paid"], ["soumise", "submitted"], ["rejetée", "rejected"], ["en attente", "pending"]];

const PATTERNS: Array<{ fr: RegExp; en: RegExp; toEn: (m: RegExpMatchArray) => string; toFr: (m: RegExpMatchArray) => string }> = [
  { fr: /^(.+) : (approuvée?|refusée?|payée?|soumise|rejetée|en attente)$/, en: /^(.+) : (approved|declined|paid|submitted|rejected|pending)$/,
    toEn: (m) => `${m[1]} : ${STATUS_WORDS.find(([f]) => f === m[2])?.[1] ?? m[2]}`,
    toFr: (m) => `${m[1]} : ${STATUS_WORDS.find(([, e]) => e === m[2])?.[0] ?? m[2]}` },
  { fr: /^Facture (.+)$/, en: /^Invoice (.+)$/, toEn: (m) => `Invoice ${m[1]}`, toFr: (m) => `Facture ${m[1]}` },
  { fr: /^Message de (.+)$/, en: /^Message from (.+)$/, toEn: (m) => `Message from ${m[1]}`, toFr: (m) => `Message de ${m[1]}` },
  { fr: /^(.+) demande (\d+) jour\(s\)$/, en: /^(.+) requests (\d+) day\(s\)$/, toEn: (m) => `${m[1]} requests ${m[2]} day(s)`, toFr: (m) => `${m[1]} demande ${m[2]} jour(s)` },
];

/** Messages de validation générés par zod. */
const ZOD: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^Required$/, () => "Obligatoire"],
  [/^Invalid email$/i, () => "Adresse e-mail invalide"],
  [/^Invalid input$/i, () => "Valeur invalide"],
  [/^Expected (\w+), received (\w+)$/, () => "Type de valeur invalide"],
  [/^String must contain at least (\d+) character\(s\)$/, (m) => `Au moins ${m[1]} caractère(s) requis`],
  [/^String must contain at most (\d+) character\(s\)$/, (m) => `${m[1]} caractère(s) maximum`],
  [/^Number must be greater than or equal to (\d+)$/, (m) => `Doit être supérieur ou égal à ${m[1]}`],
  [/^Invalid uuid$/i, () => "Identifiant invalide"],
  [/^Invalid date$/i, () => "Date invalide"],
];

export function translate(text: string, lang?: Lang): string {
  if (!lang || !text) return text;
  const direct = lang === "en" ? FR2EN.get(text) : EN2FR.get(text);
  if (direct) return direct;
  if (lang === "en" ? EN2FR.has(text) : FR2EN.has(text)) return text; // déjà dans la bonne langue
  for (const p of PATTERNS) {
    const mf = text.match(p.fr);
    if (mf) return lang === "en" ? p.toEn(mf) : text;
    const me = text.match(p.en);
    if (me) return lang === "fr" ? p.toFr(me) : text;
  }
  // « Validation error: champ: Required, autre: Invalid email »
  const v = text.match(/^(?:Validation error|Erreur de validation) ?: (.*)$/s);
  if (v) {
    const parts = v[1].split(/,\s*/).map((part) => {
      const i = part.indexOf(": ");
      const field = i > -1 ? part.slice(0, i) : "";
      const msg = i > -1 ? part.slice(i + 2) : part;
      let out = msg;
      if (lang === "fr") for (const [re, f] of ZOD) { const m = msg.match(re); if (m) { out = f(m); break; } }
      return field ? `${field}: ${out}` : out;
    });
    return `${lang === "fr" ? "Erreur de validation" : "Validation error"}: ${parts.join(", ")}`;
  }
  return text;
}
