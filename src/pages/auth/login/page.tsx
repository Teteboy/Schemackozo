import { useState, FormEvent, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import AuthShell, { Alert, authBtn, authInput, useSite } from "../AuthShell";

function LoginForm() {
  const { lang } = useSite();
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const { login } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [requiresOtp, setRequiresOtp] = useState(false);

  useEffect(() => {
    if (location.state?.message) setSuccessMessage(location.state.message);
    if (location.search?.includes("activation=required")) setError(t("Votre compte n'est pas encore activé. Contactez l'équipe pour activer votre projet.", "Your account is not yet activated. Please contact the team to activate your project."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, location.search]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userRes = await login(email, password, otp);
      const role = (userRes as any)?.role;
      showToast("success", t("Bon retour !", "Welcome back!"));
      navigate(role === "admin" || role === "staff" ? "/admin" : "/dashboard");
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Login failed";
      setError(errMessage);
      if (errMessage.includes("One-time password required")) setRequiresOtp(true);
      if ((err as any)?.response?.data?.requiresOtp) {
        setRequiresOtp(true);
        setError(t("Mot de passe à usage unique requis pour la première connexion.", "One-time password required for first-time login."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {successMessage && <Alert tone="success">{successMessage}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-bold text-encre-900">Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder={lang === "fr" ? "vous@entreprise.com" : "you@company.com"} className={authInput} />
        </label>
        <div>
          <div className="flex items-center justify-between"><label htmlFor="pw" className="text-sm font-bold text-encre-900">{t("Mot de passe", "Password")}</label><Link to="/forgot-password" className="text-sm font-semibold text-azur-600 hover:underline">{t("Mot de passe oublié ?", "Forgot password?")}</Link></div>
          <div className="relative">
            <input id="pw" type={showPass ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className={`${authInput} pr-11`} />
            <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? t("Masquer le mot de passe", "Hide password") : t("Afficher le mot de passe", "Show password")} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-encre-500 hover:text-azur-700"><i className={showPass ? "ri-eye-off-line" : "ri-eye-line"} aria-hidden /></button>
          </div>
        </div>
        {requiresOtp && (
          <label className="block text-sm font-bold text-encre-900">{t("Mot de passe à usage unique", "One-time password")}
            <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder={t("Saisissez le code reçu", "Enter the code you received")} className={authInput} />
            <span className="mt-1 block text-xs font-normal text-encre-500">{t("Utilisez le mot de passe temporaire communiqué par l'équipe.", "Use the temporary password given by the team.")}</span>
          </label>
        )}
        <button type="submit" disabled={loading} className={authBtn}>{loading ? <><i className="ri-loader-4-line animate-spin" aria-hidden />{t("Connexion…", "Signing in…")}</> : t("Se connecter", "Sign in")}</button>
      </form>
      <p className="mt-6 text-center text-sm text-encre-500">{t("Pas encore de compte ?", "Don't have an account?")} <Link to="/register" className="font-semibold text-azur-600 hover:underline">{t("Créer un compte", "Create one")}</Link></p>
    </>
  );
}

export default function Login() {
  return (
    <AuthShell title={{ fr: "Bon retour", en: "Welcome back" }} subtitle={{ fr: "Connectez-vous à votre espace SCHEMACKOZO.", en: "Sign in to your SCHEMACKOZO space." }}
      points={{ fr: ["Suivi de vos projets en temps réel", "Factures et paiements centralisés", "Support dédié par ticket"], en: ["Real-time project tracking", "Centralised invoices and payments", "Dedicated ticket support"] }}>
      <LoginForm />
    </AuthShell>
  );
}
