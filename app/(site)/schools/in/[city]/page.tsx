import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollectionView from "@/components/site/CollectionView";
import { categoryPages, cityPages, factsLine } from "@/lib/collections";
import { getPublicSchools } from "@/lib/publicSchools";
import { applyFilters, cityProvinces, schoolsHref } from "@/lib/schools";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ city: string }> };

async function load(slug: string) {
  const all = await getPublicSchools();
  const page = cityPages(all).find((p) => p.slug === slug);
  return page ? { all, page, schools: applyFilters(all, { city: page.city }) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load((await params).city);
  if (!found) return { title: "Page not found | SchoolSpot Zimbabwe" };
  const { page, schools } = found;
  return pageMetadata({
    title: `Schools in ${page.city}, Zimbabwe: compare ${schools.length} schools | SchoolSpot`,
    description: `Compare ${schools.length} schools in ${page.city}: day or boarding, girls, boys or co-ed, ZIMSEC or Cambridge, and contact details. Free for parents, no sign-up.`,
    path: page.href,
  });
}

export default async function CityPage({ params }: Props) {
  const found = await load((await params).city);
  if (!found) notFound();
  const { all, page, schools } = found;
  const facts = factsLine(schools);
  return (
    <CollectionView
      heading={`Schools in ${page.city}`}
      crumb={page.city}
      href={page.href}
      eyebrow={cityProvinces(all).get(page.city)}
      answer={`SchoolSpot lists ${schools.length} schools in ${page.city}.${facts ? ` ${facts}` : ""}`}
      note="Open a school to see its levels, exam board and contact details, or add up to three to compare side by side."
      schools={schools}
      filterHref={schoolsHref({ city: page.city })}
      links={[
        { id: "other-towns", title: "Schools in other towns", links: cityPages(all).filter((p) => p.slug !== page.slug) },
        { id: "by-type", title: "Browse by type of school", links: categoryPages(all) },
      ]}
    />
  );
}
