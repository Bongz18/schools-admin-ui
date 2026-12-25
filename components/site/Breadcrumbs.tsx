import Link from "next/link";
import JsonLd from "@/components/site/JsonLd";
import { type Crumb, breadcrumbSchema } from "@/lib/schema";

// "Home › Find a school › Harare", with the matching structured data. The last item is this page.
export default function Breadcrumbs({ crumbs, className = "" }: { crumbs: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm text-granite ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-brass">›</span>}
            {i === crumbs.length - 1 ? (
              <span aria-current="page">{crumb.name}</span>
            ) : (
              <Link href={crumb.href} className="underline decoration-line underline-offset-4 hover:text-ink hover:decoration-leaf">
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </nav>
  );
}
