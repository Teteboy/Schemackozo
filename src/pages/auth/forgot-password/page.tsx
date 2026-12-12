import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import api from "@/services/api";
import AuthShell, { Alert, authBtn, authInput, useSite } from "../AuthShell";

function ForgotForm() {
  const { lang } = useSite();
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
    } catch {
      setError(t("Une erreur est survenue. Veuillez réessayer.", "An error occurred. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <div className="space-y-5">
      <Alert tone="success">{t("Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé.", "If an account exists for this address, a reset link has just been sent.")}</Alert>
      <p className="text-sm text-encre-500">{t("Vérifiez votre boîte de réception et vos courriers indésirables. Le lien expire au bout d'une heure.", "Check your inbox and spam folder. The link expires after one hour.")}</p>
      <Link to="/login" className="inline-block text-sm font-semibold text-azur-600 hover:underline">← {t("Retour à la connexion", "Back to sign in")}</Link>
    </div>
  );
  return (
    <>
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-bold text-encre-900">Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder={lang === "fr" ? "vous@entreprise.com" : "you@company.com"} className={authInput} /></label>
        <button type="submit" disabled={loading} className={authBtn}>{loading ? <><i className="ri-loader-4-line animate-spin" aria-hidden />{t("Envoi…", "Sending…")}</> : t("Envoyer le lien", "Send reset link")}</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-azur-600 hover:underline">← {t("Retour à la connexion", "Back to sign in")}</Link></p>
    </>
  );
}

export default function ForgotPassword() {
  return (
    <AuthShell title={{ fr: "Mot de passe oublié", en: "Forgot your password?" }} subtitle={{ fr: "Saisissez votre email, nous vous envoyons un lien de réinitialisation.", en: "Enter your email and we'll send you a reset link." }}>
      <ForgotForm />
    </AuthShell>
  );
}
