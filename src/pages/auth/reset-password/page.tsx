import { useState, FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "@/services/api";
import AuthShell, { Alert, authBtn, authInput, useSite } from "../AuthShell";

function ResetForm() {
  const { lang } = useSite();
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) return setError(t("Lien invalide. Demandez une nouvelle réinitialisation.", "Invalid reset link. Please request a new one."));
    if (password !== confirmPassword) return setError(t("Les mots de passe ne correspondent pas.", "Passwords do not match."));
    if (password.length < 6) return setError(t("Le mot de passe doit contenir au moins 6 caractères.", "Password must be at least 6 characters."));
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || t("Échec de la réinitialisation. Le lien a peut-être expiré.", "Failed to reset password. The link may have expired."));
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="space-y-5">
      <Alert tone="success">{t("Votre mot de passe a été mis à jour.", "Your password has been updated.")}</Alert>
      <Link to="/login" className={authBtn}>{t("Aller à la connexion", "Go to sign in")}</Link>
    </div>
  );
  return (
    <>
      {!token && <Alert tone="error">{t("Lien invalide. Demandez une nouvelle réinitialisation.", "Invalid reset link. Please request a new one.")}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-bold text-encre-900">{t("Nouveau mot de passe", "New password")}
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required className={authInput} /></label>
        <label className="block text-sm font-bold text-encre-900">{t("Confirmer le mot de passe", "Confirm password")}
          <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className={authInput} /></label>
        <button type="submit" disabled={loading || !token} className={authBtn}>{loading ? <><i className="ri-loader-4-line animate-spin" aria-hidden />{t("Enregistrement…", "Saving…")}</> : t("Réinitialiser", "Reset password")}</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/forgot-password" className="font-semibold text-azur-600 hover:underline">{t("Demander un nouveau lien", "Request a new link")}</Link></p>
    </>
  );
}

export default function ResetPassword() {
  return (
    <AuthShell title={{ fr: "Nouveau mot de passe", en: "Set a new password" }} subtitle={{ fr: "Choisissez un mot de passe solide pour votre compte.", en: "Choose a strong password for your account." }}>
      <ResetForm />
    </AuthShell>
  );
}
