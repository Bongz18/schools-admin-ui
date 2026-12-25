import Link from "next/link";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import BrowseLinks from "@/components/site/BrowseLinks";
import JsonLd from "@/components/site/JsonLd";
import SchoolList from "@/components/site/SchoolList";
import type { CollectionLink } from "@/lib/collections";
import type { School } from "@/lib/schools";
import { listSchema } from "@/lib/schema";

// Body of a town page or a type-of-school page.
export default function CollectionView({
  heading,
  crumb,
  href,
  eyebrow,
  answer,
  note,
  schools,
  filterHref,
  links,
}: {
  heading: string;
  crumb: string;
  href: string;
  eyebrow?: string | null;
  /** The direct answer: how many schools and what they are. */
  answer: string;
  note: string;
  schools: School[];
  filterHref: string;
  links: { id: string; title: string; links: CollectionLink[] }[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
      <JsonLd data={listSchema(heading, href, schools)} />
      <Breadcrumbs
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Find a school", href: "/schools" },
          { name: crumb, href },
        ]}
      />
      {eyebrow && <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-brass">{eyebrow}</p>}
      <h1 className={`${eyebrow ? "mt-1" : "mt-8"} font-display text-[2.6rem] leading-[1.08] tracking-tight text-ink sm:text-[3.25rem]`}>
        {heading}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/80">{answer}</p>
      <p className="mt-3 max-w-2xl text-granite">{note}</p>
      <Link
        href={filterHref}
        className="mt-6 inline-flex rounded-full bg-leaf px-5 py-2.5 font-semibold text-white hover:bg-leaf-dark"
      >
        Search and filter these schools
      </Link>
      <div className="mt-8">
        <SchoolList schools={schools} />
      </div>
      <p className="mt-5 text-sm text-granite">
        <span className="font-medium text-leaf">Verified</span> schools have confirmed their own details.{" "}
        <span className="font-medium text-ink/80">Basic listings</span> come from public sources, so check with the school.
      </p>
      {links.map((group) => (
        <BrowseLinks key={group.id} {...group} />
      ))}
    </div>
  );
}
