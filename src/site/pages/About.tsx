import { usePageMeta } from "../SiteLayout";
import { useSite } from "../lang";
import { Btn, Container, Reveal, SectionHead, Photo, NetworkRule } from "../ui";
import { img } from "../content";
import fr from "@/locales/fr.json";
import en from "@/locales/en.json";
import PageHero from "./PageHero";

const TAG_EN: Record<string, string> = { "Architecture SaaS": "SaaS architecture", "Sécurité": "Security", "Données": "Data", "Marque": "Brand", "Contenu": "Content" };
const TEAM = [
  { name: "Tama Eugene Legrand", role: { fr: "Fondateur, directeur technique et PDG", en: "Founder, CTO and CEO" }, bio: "team_bio_tama", tags: ["Architecture SaaS", "Fintech"] },
  { name: "Tama Ulrich Evrard", role: { fr: "Cofondateur et directeur des opérations", en: "Co-founder and COO" }, bio: "team_bio_tama_ulrich", tags: [] },
  { name: "Muchi Pascal Remy Owona", role: { fr: "Développeur principal et analyste sécurité", en: "Lead developer and security analyst" }, bio: "team_bio_muchi", tags: ["Full-stack", "Sécurité"] },
  { name: "Djakoua Didier", role: { fr: "Concepteur et architecte de systèmes", en: "System designer and architect" }, bio: "team_bio_djakoua", tags: ["Backend", "Données"] },
  { name: "Buh Fang Che Emmanuel", role: { fr: "Designer et responsable marketing", en: "Designer and lead marketing manager" }, bio: "team_bio_buh", tags: ["Design", "Marque"] },
  { name: "Tonguo De Fotso Georgeable", role: { fr: "Opérateur marketing", en: "Marketing operator" }, bio: "team_bio_tonguoa", tags: ["Contenu"] },
];

const VALUES = [
  { icon: "ri-shield-check-line", fr: "Sécurité d'abord", en: "Security first", fd: "La sécurité n'est pas une réflexion après coup : chaque système intègre contrôle d'accès, conformité et protection des données.", ed: "Security is not an afterthought: every system includes access control, compliance and data protection." },
  { icon: "ri-code-s-slash-line", fr: "Intégrité d'ingénierie", en: "Engineering integrity", fd: "Un code propre, maintenable et testé. Nous construisons pour durer, pas seulement pour la démonstration.", ed: "Clean, maintainable, tested code. We build to last, not just for the demo." },
  { icon: "ri-handshake-line", fr: "Partenariat client", en: "Client partnership", fd: "Nous ne prenons pas seulement des briefs : votre réussite est la nôtre, sur la durée.", ed: "We do not just take briefs: your success is ours, for the long term." },
  { icon: "ri-global-line", fr: "Africain et global", en: "African and global", fd: "Nés en Afrique, construits pour le monde, avec une compréhension fine des réalités locales.", ed: "Born in Africa, built for the world, with a close understanding of local realities." },
];

export default function About() {
  const { tr, lang } = useSite();
  const bios = (lang === "fr" ? fr : en).about as Record<string, string>;
  usePageMeta(tr({ fr: "À propos", en: "About" }), tr({ fr: "Mission, valeurs et équipe de SCHEMACKOZO, basée à Yaoundé.", en: "SCHEMACKOZO's mission, values and team, based in Yaoundé." }));

  return (
    <>
      <PageHero
        crumbs={[{ to: "/", label: tr({ fr: "Accueil", en: "Home" }) }, { label: tr({ fr: "À propos", en: "About" }) }]}
        eyebrow={tr({ fr: "Entreprise", en: "Company" })}
        title={tr({ fr: "Une équipe d'ingénieurs née à Yaoundé, tournée vers le monde", en: "An engineering team born in Yaoundé, open to the world" })}
        lead={tr({ fr: "SCHEMACKOZO conçoit des logiciels, des automatisations et des dispositifs de sécurité pour des organisations qui exigent de la fiabilité.", en: "SCHEMACKOZO builds software, automation and security systems for organizations that demand reliability." })}
        image={{ src: img("coding-team"), alt: tr({ fr: "Développeurs réunis autour d'une table avec leurs ordinateurs portables", en: "Developers gathered around a table with laptops" }) }}
      />

      <section className="py-16">
        <Container className="grid gap-10 lg:grid-cols-3">
          {[
            { t: tr({ fr: "Notre mission", en: "Our mission" }), d: tr({ fr: "Rendre l'ingénierie logicielle de haut niveau accessible aux organisations, avec une attention particulière aux marchés émergents.", en: "Make high-level software engineering accessible to organizations, with particular attention to emerging markets." }), icon: "ri-focus-3-line" },
            { t: tr({ fr: "Notre vision", en: "Our vision" }), d: tr({ fr: "Devenir le partenaire d'ingénierie le plus fiable des organisations ambitieuses, reconnu pour l'excellence technique et la transparence.", en: "Become the most trusted engineering partner for ambitious organizations, known for technical excellence and transparency." }), icon: "ri-eye-line" },
            { t: tr({ fr: "Notre approche", en: "Our approach" }), d: tr({ fr: "Un studio d'ingénierie de produits : nous questionnons les hypothèses et construisons des systèmes conçus pour le long terme.", en: "A product engineering studio: we question assumptions and build systems designed for the long term." }), icon: "ri-route-line" },
          ].map((x) => (
            <Reveal key={x.t}><div className="h-full rounded-2xl border border-trait p-7"><span className="flex h-11 w-11 items-center justify-center rounded-lg bg-azur-100 text-azur-700"><i className={`${x.icon} text-xl`} aria-hidden /></span><h2 className="mt-4 font-manrope text-xl font-extrabold text-encre-900">{x.t}</h2><p className="mt-2 text-encre-700">{x.d}</p></div></Reveal>
          ))}
        </Container>
      </section>

      <section className="bg-brume py-16">
        <Container>
          <SectionHead eyebrow={tr({ fr: "Valeurs", en: "Values" })} title={tr({ fr: "Ce pour quoi nous nous engageons", en: "What we stand for" })} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.fr} className="flex gap-4 rounded-2xl border border-trait bg-white p-6">
                <i className={`${v.icon} text-3xl text-azur-600`} aria-hidden />
                <div><h3 className="font-manrope text-lg font-extrabold text-encre-900">{tr({ fr: v.fr, en: v.en })}</h3><p className="mt-1 text-encre-700">{tr({ fr: v.fd, en: v.ed })}</p></div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="equipe" className="py-16">
        <Container>
          <SectionHead eyebrow={tr({ fr: "Équipe", en: "Team" })} title={tr({ fr: "Les personnes derrière vos projets", en: "The people behind your projects" })} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => {
              const initials = m.name.split(" ").filter((p) => p.length > 2 || p === p.toUpperCase()).map((p) => p[0]).slice(0, 2).join("");
              return (
                <Reveal key={m.name}>
                  <article className="h-full rounded-2xl border border-trait bg-white p-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-azur-600 font-manrope text-xl font-extrabold text-white" aria-hidden>{initials}</div>
                    <h3 className="mt-4 font-manrope text-lg font-extrabold text-encre-900">{m.name}</h3>
                    <p className="text-sm font-semibold text-azur-700">{tr(m.role)}</p>
                    <p className="mt-3 text-sm leading-relaxed text-encre-700">{bios[m.bio]}</p>
                    {m.tags.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{m.tags.map((t) => <span key={t} className="rounded-md bg-azur-50 px-2 py-0.5 font-mono text-xs text-azur-800">{TAG_EN[t] && lang === "en" ? TAG_EN[t] : t}</span>)}</div>}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="pb-16">
        <Container>
          <NetworkRule className="mb-10" />
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Photo src={img("corridor")} small={img("corridor", true)} alt={tr({ fr: "Couloir lumineux d'un bureau moderne", en: "Bright corridor of a modern office" })} ratio="aspect-[16/10]" />
            <div><h2 className="font-manrope text-3xl font-extrabold text-encre-900">{tr({ fr: "Envie de nous rejoindre ?", en: "Want to join us?" })}</h2><p className="mt-3 text-lg text-encre-700">{tr({ fr: "Nous accueillons des ingénieurs, des designers et des profils sécurité curieux et rigoureux.", en: "We welcome curious, rigorous engineers, designers and security profiles." })}</p><div className="mt-6"><Btn to="/carrieres" arrow>{tr({ fr: "Voir les carrières", en: "See careers" })}</Btn></div></div>
          </div>
        </Container>
      </section>
    </>
  );
}
