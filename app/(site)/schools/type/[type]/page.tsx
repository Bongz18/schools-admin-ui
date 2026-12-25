import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollectionView from "@/components/site/CollectionView";
import { CATEGORIES, MIN_SCHOOLS_FOR_PAGE, categoryPages, cityPages, factsLine, inCategory } from "@/lib/collections";
import { getPublicSchools } from "@/lib/publicSchools";
import { schoolsHref } from "@/lib/schools";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ type: string }> };

async function load(slug: string) {
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return null;
  const all = await getPublicSchools();
  const schools = inCategory(all, category);
  return schools.length >= MIN_SCHOOLS_FOR_PAGE ? { all, category, schools } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load((await params).type);
  if (!found) return { title: "Page not found | SchoolSpot Zimbabwe" };
  const { category, schools } = found;
  return pageMetadata({
    title: `${category.heading}: compare ${schools.length} schools | SchoolSpot`,
    description: `Compare ${schools.length} ${category.noun} in Zimbabwe, with location, levels, exam board and contact details. Free for parents, no sign-up.`,
    path: `/schools/type/${category.slug}`,
  });
}

export default async function TypePage({ params }: Props) {
  const found = await load((await params).type);
  if (!found) notFound();
  const { all, category, schools } = found;
  const href = `/schools/type/${category.slug}`;
  const facts = factsLine(schools, [category.slug]);
  return (
    <CollectionView
      heading={category.heading}
      crumb={category.label}
      href={href}
      answer={`SchoolSpot lists ${schools.length} ${category.noun} in Zimbabwe.${facts ? ` ${facts}` : ""}`}
      note={`${category.intro} ${category.ask}`}
      schools={schools}
      filterHref={schoolsHref(category.filters)}
      links={[
        { id: "by-town", title: "Browse by town", links: cityPages(all) },
        { id: "other-types", title: "Other types of school", links: categoryPages(all).filter((p) => p.href !== href) },
      ]}
    />
  );
}
