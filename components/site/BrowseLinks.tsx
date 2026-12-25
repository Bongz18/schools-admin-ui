import Link from "next/link";
import type { CollectionLink } from "@/lib/collections";

// A quiet row of links to other list pages, so parents (and Google) can move between them.
export default function BrowseLinks({ id, title, links }: { id: string; title: string; links: CollectionLink[] }) {
  if (!links.length) return null;
  return (
    <section aria-labelledby={id} className="mt-14">
      <span aria-hidden="true" className="block h-px w-10 bg-brass" />
      <h2 id={id} className="mt-4 font-display text-[1.6rem] leading-tight text-ink">{title}</h2>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[0.95rem] text-ink transition hover:border-brass/60"
            >
              {link.label} <span className="text-sm text-granite">{link.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
