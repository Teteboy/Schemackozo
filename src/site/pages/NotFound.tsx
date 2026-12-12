import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container } from "../ui";
import { SERVICES } from "../content";
import { Link } from "react-router-dom";

export default function NotFound() {
  const { tr } = useSite();
  usePageMeta(tr({ fr: "Page introuvable", en: "Page not found" }));
  return (
    <section className="py-24">
      <Container className="max-w-2xl text-center">
        <p className="font-mono text-sm text-azur-700">404</p>
        <h1 className="mt-3 font-manrope text-4xl font-extrabold text-encre-900">{tr({ fr: "Cette page est introuvable", en: "This page could not be found" })}</h1>
        <p className="mt-4 text-lg text-encre-700">{tr({ fr: "Le lien est peut-être incorrect ou la page a été déplacée. Voici où aller ensuite.", en: "The link may be wrong or the page may have moved. Here is where to go next." })}</p>
        <div className="mt-8 flex justify-center gap-3"><Btn to="/" arrow>{tr({ fr: "Retour à l'accueil", en: "Back to home" })}</Btn><Btn to="/contact" variant="secondary">Contact</Btn></div>
        <ul className="mt-10 grid gap-2 text-left sm:grid-cols-2">{SERVICES.map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-encre-900 hover:bg-azur-50"><i className={`${s.icon} text-azur-600`} aria-hidden />{tr(s.title)}</Link></li>)}</ul>
      </Container>
    </section>
  );
}
