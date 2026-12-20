import Link from "next/link";
import { SITE_URL, CONTACT_EMAIL } from "./site";
import { DEFAULT_CITY, areaPath, cityHome } from "./areas";

/** Structured data for search engines. "<" is escaped so text typed by owners can't end the script tag. */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const abs = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;

export const ORG = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: "FindPG",
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512x512.png`, width: 512, height: 512 },
  email: CONTACT_EMAIL,
};

export const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "FindPG",
  alternateName: "FindPG.online",
  url: `${SITE_URL}/`,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#org` },
};

export type Crumb = { name: string; path: string };

/** Home > (City) > Main area > Place > PG. Bangalore's home page is the site's home page, so it gets no city step. */
export function crumbsFor(city: string, main?: string, place?: string, last?: Crumb): Crumb[] {
  const out: Crumb[] = [{ name: "Home", path: "/" }];
  if (city !== DEFAULT_CITY) out.push({ name: city, path: cityHome(city) });
  if (main) out.push({ name: main, path: areaPath(main, undefined, city) });
  if (main && place) out.push({ name: place, path: areaPath(main, place, city) });
  if (last) out.push(last);
  return out;
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

/** The visible trail of links, last step not linked. */
export function Breadcrumbs({ crumbs, light = false }: { crumbs: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`crumbs${light ? " light" : ""}`}>
      <ol>
        {crumbs.map((c, i) => (
          <li key={c.path + i}>
            {i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
