// Structured data (schema.org) that tells Google and AI assistants what each page is about.
// Only facts already shown on the page go in here.
import { type School, isBasicListing, schoolHref } from "@/lib/schools";
import { SITE_URL } from "@/lib/collections";
import { parsePhones } from "@/lib/phones";
import type { GuideSummary } from "@/lib/guides";

export type Crumb = { name: string; href: string };

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const absolute = (href: string) => (href === "/" ? SITE_URL : `${SITE_URL}${href}`);
const withHttps = (url: string) => (url.startsWith("http") ? url : `https://${url}`);

export function siteSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "SchoolSpot Zimbabwe",
        alternateName: "SchoolSpot",
        url: SITE_URL,
        logo: `${SITE_URL}/logo-mark.png`,
        description: "An independent directory that helps parents find and compare schools in Zimbabwe.",
        email: "schoolspotzw@gmail.com",
        areaServed: { "@type": "Country", name: "Zimbabwe" },
        sameAs: ["https://www.facebook.com/SchoolSpotZW"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "SchoolSpot Zimbabwe",
        alternateName: "SchoolSpot",
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absolute(crumb.href),
    })),
  };
}

export function schoolSchema(school: School) {
  const page = absolute(schoolHref(school));
  const phone = parsePhones(school.phone).flatMap((group) => group.numbers).find((number) => number.href);
  const socials = (school.social_links ?? []).map((link) => link.url).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": page,
    url: page,
    name: school.name,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": ORGANIZATION_ID },
    // The date the school confirmed its details. Basic listings have none.
    ...(!isBasicListing(school) && school.verified_at ? { lastReviewed: school.verified_at.slice(0, 10) } : {}),
    mainEntity: {
      "@type": "School",
      "@id": `${page}#school`,
      name: school.name,
      ...(school.description ? { description: school.description } : {}),
      // The school's own website, not ours: SchoolSpot is not the school.
      ...(school.website ? { url: withHttps(school.website) } : {}),
      ...(phone?.href ? { telephone: phone.href.replace(/^tel:/, "") } : {}),
      ...(school.email ? { email: school.email } : {}),
      ...(school.founded && /^\d{4}$/.test(school.founded.trim()) ? { foundingDate: school.founded.trim() } : {}),
      ...(socials.length ? { sameAs: socials } : {}),
      address: {
        "@type": "PostalAddress",
        ...(school.address ? { streetAddress: [school.address, school.suburb].filter(Boolean).join(", ") } : {}),
        ...(school.city ? { addressLocality: school.city } : {}),
        ...(school.province ? { addressRegion: school.province } : {}),
        addressCountry: "ZW",
      },
    },
  };
}

export function listSchema(name: string, href: string, schools: School[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: absolute(href),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: schools.length,
      itemListElement: schools.map((school, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: school.name,
        url: absolute(schoolHref(school)),
      })),
    },
  };
}

export function guideSchema(guide: GuideSummary) {
  const page = absolute(`/guides/${guide.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    dateModified: guide.updated,
    mainEntityOfPage: page,
    image: `${SITE_URL}/opengraph-image.jpg`,
    inLanguage: "en",
    author: { "@type": "Organization", name: "SchoolSpot Zimbabwe", url: SITE_URL },
    publisher: { "@id": ORGANIZATION_ID },
  };
}
