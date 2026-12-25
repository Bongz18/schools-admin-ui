import Link from "next/link";
import { type CollectionLink, categoryPages, cityPages } from "@/lib/collections";
import { getPublicSchools } from "@/lib/publicSchools";

// "Still choosing a school?" links near the top of a guide, so parents who came for dates or results
// can go straight to boarding, girls', boys' or mission schools, or schools in the main towns.
const TYPES = ["boarding", "girls", "boys", "mission"].map((slug) => `/schools/type/${slug}`);

export default async function GuideSchoolLinks({ title, intro }: { title: string; intro: string }) {
  let links: CollectionLink[];
  try {
    const schools = await getPublicSchools();
    links = [...categoryPages(schools).filter((page) => TYPES.includes(page.href)), ...cityPages(schools).slice(0, 2)];
  } catch {
    return null; // The guide matters more than these links, so never let them break it.
  }
  if (!links.length) return null;
  return (
    <aside aria-labelledby="guide-schools" className="mt-6 rounded-2xl border border-line bg-white p-6 print:hidden">
      <h2 id="guide-schools" className="font-display text-[1.4rem] leading-tight text-ink">{title}</h2>
      <p className="mt-2 text-ink/75">{intro}</p>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-[0.95rem] font-medium text-leaf transition hover:border-brass/60"
            >
              {link.label} <span className="text-sm font-normal text-granite">{link.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
