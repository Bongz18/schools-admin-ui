import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { SITE_URL, categoryPages, cityPages, isThinListing } from "@/lib/collections";
import { getPublicSchools } from "@/lib/publicSchools";

// Lists the public pages for Google. Published schools and basic listings appear (the anon key
// can't read drafts), so a school shows up here automatically once parents can see it.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/schools`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/compare`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/how-it-works`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/for-schools`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/school-term`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/guides`, changeFrequency: "weekly", priority: 0.6 },
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: new Date(guide.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  // Throws if the read fails, which keeps the last good sitemap instead of one with every school missing.
  const schools = await getPublicSchools();

  for (const page of [...cityPages(schools), ...categoryPages(schools)]) {
    pages.push({ url: `${SITE_URL}${page.href}`, changeFrequency: "weekly", priority: 0.8 });
  }

  for (const school of schools) {
    if (!school.slug || isThinListing(school)) continue;
    pages.push({
      url: `${SITE_URL}/schools/${school.slug}`,
      lastModified: school.updated_at ? new Date(school.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return pages;
}
