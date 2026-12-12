import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SiteLangProvider } from "./lang";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

/** Définit le titre et la description de la page courante. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | SCHEMACKOZO` : "SCHEMACKOZO | Génie logiciel, IA et cybersécurité";
    if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}

/** Enveloppe des pages publiques : toujours claires, quel que soit le thème du reste de l'application. */
export default function SiteLayout() {
  useEffect(() => {
    const root = document.documentElement;
    const prev = ["dark", "light"].filter((c) => root.classList.contains(c));
    root.classList.remove("dark", "light");
    root.classList.add("site-public");
    // Le ThemeProvider de l'application peut remettre dark/light : on le neutralise tant que le site est affiché.
    const guard = new MutationObserver(() => {
      if (root.classList.contains("dark") || root.classList.contains("light")) root.classList.remove("dark", "light");
    });
    guard.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      guard.disconnect();
      root.classList.remove("site-public");
      prev.forEach((c) => root.classList.add(c));
    };
  }, []);

  return (
    <SiteLangProvider>
      <div className="min-h-screen bg-white font-inter text-encre-700 antialiased">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-azur-600 focus:px-4 focus:py-2 focus:text-white">Aller au contenu</a>
        <ScrollManager />
        <SiteHeader />
        <main id="contenu" className="pt-[68px] lg:pt-[116px]">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </SiteLangProvider>
  );
}
