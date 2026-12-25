// Search-friendly list pages: one per town (/schools/in/harare) and one per kind of school
// (/schools/type/boarding). A page only exists once it has enough schools to be useful, so new
// towns get a page automatically as schools are added and Google never sees near-empty ones.
import { type School, applyFilters, schoolsHref } from "@/lib/schools";

export const SITE_URL = "https://www.schoolspot.co.zw";
export const MIN_SCHOOLS_FOR_PAGE = 3;

export function citySlug(city: string) {
  return city.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

type Filters = Parameters<typeof schoolsHref>[0];

export type Category = {
  slug: string;
  /** Page heading, e.g. "Boarding schools in Zimbabwe". */
  heading: string;
  /** Short link text. */
  label: string;
  /** Used in sentences: "SchoolSpot lists 40 schools with boarding places in Zimbabwe". */
  noun: string;
  filters: Filters;
  /** One or two plain facts about this kind of school. */
  intro: string;
  ask: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "boarding",
    heading: "Boarding schools in Zimbabwe",
    label: "Boarding schools",
    noun: "schools with boarding places",
    filters: { boarding: "boarding" },
    intro: "Some take boarders only, and others take both boarders and day pupils. Each listing says which.",
    ask: "Ask the school about boarding fees, exeat weekends and what to pack before you apply.",
  },
  {
    slug: "girls",
    heading: "Girls' schools in Zimbabwe",
    label: "Girls' schools",
    noun: "girls' schools",
    filters: { gender: "girls" },
    intro: "Each listing shows whether the school takes day pupils, boarders or both, and which exams it offers.",
    ask: "Ask the school about places in your daughter's year and when applications close.",
  },
  {
    slug: "boys",
    heading: "Boys' schools in Zimbabwe",
    label: "Boys' schools",
    noun: "boys' schools",
    filters: { gender: "boys" },
    intro: "Each listing shows whether the school takes day pupils, boarders or both, and which exams it offers.",
    ask: "Ask the school about places in your son's year and when applications close.",
  },
  {
    slug: "mission",
    heading: "Mission schools in Zimbabwe",
    label: "Mission schools",
    noun: "mission and church schools",
    filters: { sector: "mission" },
    intro: "These are schools run by, or linked to, a church. Each profile names the church where we know it.",
    ask: "Ask the school whether it gives priority to church members and what worship pupils attend.",
  },
  {
    slug: "government",
    heading: "Government schools in Zimbabwe",
    label: "Government schools",
    noun: "government schools",
    filters: { sector: "government" },
    intro: "Each listing shows the levels taught and, where we know it, whether the school has boarding places.",
    ask: "Ask the school about levies, zoning and places in your child's year.",
  },
  {
    slug: "private",
    heading: "Private schools in Zimbabwe",
    label: "Private schools",
    noun: "private and independent schools",
    filters: { sector: "private" },
    intro: "This includes independent trust schools. Fees appear once a school has confirmed them with us.",
    ask: "Ask the school for its full fee sheet, including deposits and levies.",
  },
  {
    slug: "cambridge",
    heading: "Cambridge schools in Zimbabwe",
    label: "Cambridge schools",
    noun: "schools offering Cambridge",
    filters: { curriculum: "Cambridge" },
    intro: "Some offer Cambridge only and others offer it alongside ZIMSEC. Each listing says which.",
    ask: "ZIMSEC rules change from 2027, so ask the school what it plans to offer.",
  },
  {
    slug: "zimsec",
    heading: "ZIMSEC schools in Zimbabwe",
    label: "ZIMSEC schools",
    noun: "schools offering ZIMSEC",
    filters: { curriculum: "ZIMSEC" },
    intro: "Each listing shows the levels taught, such as O Level only or O and A Level.",
    ask: "Ask the school which subjects it enters pupils for.",
  },
  {
    slug: "special-needs",
    heading: "Special needs and inclusive schools in Zimbabwe",
    label: "Special needs schools",
    noun: "special needs and inclusive schools",
    filters: { needs: "special" },
    intro: "Each school's page says which needs it supports.",
    ask: "Talk to the school about your child before you apply.",
  },
];

/** Schools in one category, sorted the same way as Find a school. */
export function inCategory(schools: School[], category: Category) {
  return applyFilters(schools, category.filters);
}

export type CollectionLink = { label: string; href: string; count: number };

/** Towns with enough schools for a page of their own, most schools first. */
export function cityPages(schools: Pick<School, "city">[]): (CollectionLink & { city: string; slug: string })[] {
  const counts = new Map<string, number>();
  for (const s of schools) if (s.city) counts.set(s.city, (counts.get(s.city) ?? 0) + 1);
  return Array.from(counts)
    .filter(([, count]) => count >= MIN_SCHOOLS_FOR_PAGE)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([city, count]) => ({ city, slug: citySlug(city), label: `Schools in ${city}`, href: `/schools/in/${citySlug(city)}`, count }));
}

export function categoryPages(schools: School[]): CollectionLink[] {
  return CATEGORIES.map((c) => ({ label: c.label, href: `/schools/type/${c.slug}`, count: inCategory(schools, c).length })).filter(
    (page) => page.count >= MIN_SCHOOLS_FOR_PAGE,
  );
}

/** The best link for a town: its own page if it has one, otherwise the filtered list. */
export function cityHref(schools: Pick<School, "city">[], city: string) {
  return cityPages(schools).find((page) => page.city === city)?.href ?? schoolsHref({ city });
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "5 are girls' schools, 7 have boarding places": counted from the listings, so it is always current. */
export function factsLine(schools: School[], skip: string[] = []) {
  const count = (slug: string) => {
    const category = CATEGORIES.find((c) => c.slug === slug);
    return category && !skip.includes(slug) ? inCategory(schools, category).length : 0;
  };
  const parts = [
    [count("boarding"), "has boarding places", "have boarding places"],
    [count("girls"), "is for girls", "are for girls"],
    [count("boys"), "is for boys", "are for boys"],
    [count("cambridge"), "offers Cambridge", "offer Cambridge"],
    [count("special-needs"), "supports special needs", "support special needs"],
  ]
    .filter(([n]) => (n as number) > 0 && (n as number) < schools.length)
    .map(([n, one, many]) => plural(n as number, one as string, many as string));
  if (!parts.length) return null;
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `Of these, ${list}.`;
}

/**
 * A basic listing with too little on it to help anyone who lands there from Google. It stays on
 * SchoolSpot but is left out of search results until there is more to show.
 */
export function isThinListing(school: Pick<School, "status" | "description" | "website">) {
  return school.status === "listed" && (school.description ?? "").trim().length < 80 && !school.website;
}
