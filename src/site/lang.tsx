import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";

export type SiteLang = "fr" | "en";
export type Bi = { fr: string; en: string };

interface SiteLangValue {
  lang: SiteLang;
  setLang: (l: SiteLang) => void;
  /** Pick the string of the active language. Plain strings are returned unchanged. */
  tr: (v: Bi | string) => string;
  money: (amount: number) => string;
  date: (d: string | Date) => string;
}

const Ctx = createContext<SiteLangValue | null>(null);
const KEY = "schm_site_lang";

function initial(): SiteLang {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "fr" || stored === "en") return stored;
  } catch {
    /* storage unavailable */
  }
  return "fr"; // French is the primary language of the site
}

export function SiteLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>(initial);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const setLang = useCallback((l: SiteLang) => setLangState(l), []);
  const tr = useCallback((v: Bi | string) => (typeof v === "string" ? v : v[lang]), [lang]);
  const money = useCallback(
    (n: number) =>
      lang === "fr"
        ? `${new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ")} FCFA`
        : `${new Intl.NumberFormat("en-US").format(n)} XAF`,
    [lang],
  );
  const date = useCallback(
    (d: string | Date) =>
      new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(
        new Date(d),
      ),
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, tr, money, date }), [lang, setLang, tr, money, date]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite must be used inside SiteLangProvider");
  return v;
}
