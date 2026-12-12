import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Container, Eyebrow } from "../ui";

export default function PageHero({ crumbs, eyebrow, title, lead, children, image }: { crumbs?: { to?: string; label: string }[]; eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; image?: { src: string; alt: string } }) {
  return (
    <section className="relative overflow-hidden bg-azur-50">
      <Container className={`py-12 sm:py-16 ${image ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]" : ""}`}>
        <div>
          {crumbs && (
            <nav aria-label="Fil d'Ariane" className="mb-5 text-sm text-encre-500">
              <ol className="flex flex-wrap items-center gap-2">
                {crumbs.map((c, i) => (
                  <li key={i} className="inline-flex items-center gap-2">
                    {c.to ? <Link to={c.to} className="hover:text-azur-700">{c.label}</Link> : <span aria-current="page" className="text-encre-900">{c.label}</span>}
                    {i < crumbs.length - 1 && <i className="ri-arrow-right-s-line" aria-hidden />}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="mt-3 max-w-3xl font-manrope text-[36px] font-extrabold leading-[1.1] tracking-tight text-encre-900 sm:text-[48px]">{title}</h1>
          {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-encre-700">{lead}</p>}
          {children && <div className="mt-7">{children}</div>}
        </div>
        {image && (
          <div className="overflow-hidden rounded-3xl shadow-n3">
            <img src={image.src} alt={image.alt} className="aspect-[4/3] w-full object-cover" fetchPriority="high" />
          </div>
        )}
      </Container>
    </section>
  );
}
