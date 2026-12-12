import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import AuthShell, { Alert, authBtn, authInput, useSite } from "../AuthShell";

function RegisterForm() {
  const { lang } = useSite();
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const { register } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const strength = [password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { setError(t("Le mot de passe doit contenir au moins 8 caractères.", "Password must be at least 8 characters.")); return; }
    setError("");
    setLoading(true);
    try {
      const user = await register(name, email, password);
      showToast("success", t("Compte créé ! Bienvenue chez SCHEMACKOZO.", "Account created! Welcome to SCHEMACKOZO."));
      navigate(user.role === "admin" || user.role === "staff" ? "/admin" : "/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-bold text-encre-900">{t("Nom complet", "Full name")}
          <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Jean Dupont" className={authInput} /></label>
        <label className="block text-sm font-bold text-encre-900">Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder={lang === "fr" ? "vous@entreprise.com" : "you@company.com"} className={authInput} /></label>
        <div>
          <label htmlFor="rpw" className="text-sm font-bold text-encre-900">{t("Mot de passe", "Password")}</label>
          <div className="relative">
            <input id="rpw" type={showPass ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder={t("8 caractères minimum", "At least 8 characters")} className={`${authInput} pr-11`} />
            <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? t("Masquer le mot de passe", "Hide password") : t("Afficher le mot de passe", "Show password")} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-encre-500 hover:text-azur-700"><i className={showPass ? "ri-eye-off-line" : "ri-eye-line"} aria-hidden /></button>
          </div>
          {password && <div className="mt-2 flex gap-1" aria-hidden>{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? (strength < 3 ? "bg-amber-500" : "bg-emerald-500") : "bg-brume"}`} />)}</div>}
        </div>
        <button type="submit" disabled={loading} className={authBtn}>{loading ? <><i className="ri-loader-4-line animate-spin" aria-hidden />{t("Création…", "Creating…")}</> : t("Créer mon compte", "Create my account")}</button>
      </form>
      <p className="mt-6 text-center text-sm text-encre-500">{t("Déjà un compte ?", "Already have an account?")} <Link to="/login" className="font-semibold text-azur-600 hover:underline">{t("Se connecter", "Sign in")}</Link></p>
    </>
  );
}

export default function Register() {
  return (
    <AuthShell title={{ fr: "Créer votre compte", en: "Create your account" }} subtitle={{ fr: "Accédez à votre espace client SCHEMACKOZO.", en: "Access your SCHEMACKOZO client space." }}
      points={{ fr: ["Suivi de vos projets en temps réel", "Factures et paiements centralisés", "Support dédié par ticket"], en: ["Real-time project tracking", "Centralised invoices and payments", "Dedicated ticket support"] }}>
      <RegisterForm />
    </AuthShell>
  );
}
