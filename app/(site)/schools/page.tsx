import type { Metadata } from "next";
import Link from "next/link";
import { publicSupabase } from "@/lib/supabaseServer";
import {
  cityProvinces,
  CURRICULUM_OPTIONS,
  FEE_OPTIONS,
  GENDER_LABELS,
  PANEL_FILTER_KEYS,
  PUBLIC_STATUSES,
  SCHOOL_COLUMNS,
  type School,
  applyFilters,
  SECTOR_OPTIONS,
  SPECIAL_NEEDS_LABEL,
  forPublic,
  formatUsd,
  readFilters,
  schoolsHref,
  type SchoolFilters,
} from "@/lib/schools";
import FilterPanel from "@/components/site/FilterPanel";
import SortSelect from "@/components/site/SortSelect";
import BrowseLinks from "@/components/site/BrowseLinks";
import SchoolList from "@/components/site/SchoolList";
import { categoryPages, cityHref, cityPages } from "@/lib/collections";
import { pageMetadata } from "@/lib/seo";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Filtered lists are the same page to Google, so they all point to one main address: the town's own
// page when only a town is chosen, otherwise the full list.
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const filters = readFilters(await searchParams);
  const onlyCity = filters.city && !filters.q && !PANEL_FILTER_KEYS.some((key) => filters[key]);
  let path = "/schools";
  if (onlyCity) {
    const { data } = await publicSupabase().from("schools").select("city").in("status", PUBLIC_STATUSES).limit(1000);
    const href = cityHref(data ?? [], filters.city as string);
    if (!href.includes("?")) path = href;
  }
  return pageMetadata({
    title: "Find a school in Zimbabwe: search by town, fees and type | SchoolSpot",
    description:
      "Search and filter schools in Zimbabwe by city, fees, boarding, curriculum and type of school, including special needs and inclusive schools.",
    path,
  });
}

export const revalidate = 60;

export default async function SchoolsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filters = readFilters(await searchParams);
  const { data, error } = await publicSupabase()
    .from("schools")
    .select(SCHOOL_COLUMNS)
    .in("status", PUBLIC_STATUSES)
    .limit(1000);

  const all = ((data ?? []) as unknown as School[]).map(forPublic);
  const schools = applyFilters(all, filters);
  const city = filters.city;

  // Cities parents can switch to, with how many schools each has.
  const cityCounts = new Map<string, number>();
  for (const s of all) if (s.city) cityCounts.set(s.city, (cityCounts.get(s.city) ?? 0) + 1);
  const cities = Array.from(cityCounts.keys()).sort();
  const region = city ? cityProvinces(all).get(city) ?? null : null;

  const activeCount = PANEL_FILTER_KEYS.filter((key) => filters[key]).length;
  const hasFilters = activeCount > 0 || !!filters.q;

  // Name searches inside one city also look elsewhere, so a parent who doesn't know where a
  // school is doesn't hit a dead end.
  const elsewhere = city && filters.q
    ? applyFilters(all, { ...filters, city: undefined }).filter((s) => s.city && s.city !== city)
    : [];
  const elsewhereByCity = Array.from(
    elsewhere.reduce((map, s) => map.set(s.city as string, (map.get(s.city as string) ?? 0) + 1), new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  // Chips for the filters that are on; each removes just that filter.
  const sectorLabel = SECTOR_OPTIONS.find((o) => o.value === filters.sector)?.label;
  type Chip = { key: keyof SchoolFilters; text: string };
  const chips = ([
    filters.q ? { key: "q", text: `\u201c${filters.q}\u201d` } : null,
    filters.needs === "special" ? { key: "needs", text: SPECIAL_NEEDS_LABEL } : null,
    filters.gender ? { key: "gender", text: GENDER_LABELS[filters.gender] ?? filters.gender } : null,
    filters.boarding ? { key: "boarding", text: filters.boarding === "day" ? "Day places" : "Boarding places" } : null,
    sectorLabel ? { key: "sector", text: sectorLabel } : null,
    filters.maxfee ? { key: "maxfee", text: `Up to ${formatUsd(Number(filters.maxfee))} a term` } : null,
    filters.curriculum ? { key: "curriculum", text: filters.curriculum } : null,
  ] as (Chip | null)[]).filter((chip): chip is Chip => !!chip);

  const field =
    "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-ink focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20";
  const label = "block text-sm font-medium text-granite";

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      {city ? (
        <>
          {region && <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brass">{region}</p>}
          <h1 className="mt-1 font-display text-[2.6rem] leading-tight tracking-tight text-ink sm:text-[3.25rem]">Schools in {city}</h1>
        </>
      ) : (
        <h1 className="font-display text-[2.6rem] leading-tight tracking-tight text-ink sm:text-[3.25rem]">Find a school</h1>
      )}

      {/* Switch city without losing the other filters */}
      <details className="group relative mt-3 inline-block">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[0.95rem] text-granite [&::-webkit-details-marker]:hidden">
          <span>{city ? `Showing ${city} only` : "Showing all of Zimbabwe"}</span>
          <span className="font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 group-open:decoration-leaf">
            {city ? "Change" : "Choose a city"}
          </span>
        </summary>
        <ul className="absolute left-0 z-30 mt-2 max-h-[60vh] w-64 overflow-y-auto rounded-2xl border border-line bg-white py-2 shadow-[0_24px_50px_-24px_rgba(15,42,34,0.4)]">
          {[{ name: undefined as string | undefined, label: "All of Zimbabwe", count: all.length }, ...cities.map((name) => ({ name, label: name, count: cityCounts.get(name) ?? 0 }))].map((option) => {
            const current = option.name === city;
            return (
              <li key={option.label}>
                <Link
                  href={schoolsHref(filters, { city: option.name })}
                  aria-current={current ? "page" : undefined}
                  className={`flex items-center justify-between px-4 py-2.5 hover:bg-paper ${current ? "font-semibold text-leaf" : "text-ink"}`}
                >
                  <span>{option.label}</span>
                  <span className="text-sm text-granite">{option.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </details>

      <form method="get" action="/schools" className="mt-7 flex flex-wrap items-stretch gap-3">
        {city && <input type="hidden" name="city" value={city} />}
        {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
        <div className="relative min-w-0 flex-1">
          <label htmlFor="q" className="sr-only">School name or area</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q ?? ""}
            placeholder={city ? `Search ${city} schools or areas` : "School name or area, e.g. Borrowdale"}
            className="h-full w-full rounded-full border border-ink/15 bg-white py-2.5 pl-5 pr-12 text-ink focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
          />
          <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-leaf text-white hover:bg-leaf-dark">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="9" cy="9" r="5.5" />
              <path d="m13.2 13.2 3.3 3.3" />
            </svg>
          </button>
        </div>
        <FilterPanel activeCount={activeCount} clearHref={schoolsHref({ q: filters.q, city, sort: filters.sort })}>
          <div>
            <label htmlFor="needs" className={label}>Learning support</label>
            <select id="needs" name="needs" defaultValue={filters.needs ?? ""} className={field}>
              <option value="">All schools</option>
              <option value="special">{SPECIAL_NEEDS_LABEL}</option>
            </select>
          </div>
          <div>
            <label htmlFor="gender" className={label}>Pupils</label>
            <select id="gender" name="gender" defaultValue={filters.gender ?? ""} className={field}>
              <option value="">Any</option>
              {Object.entries(GENDER_LABELS).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="boarding" className={label}>Day or boarding</label>
            <select id="boarding" name="boarding" defaultValue={filters.boarding ?? ""} className={field}>
              <option value="">Either</option>
              <option value="day">Day places</option>
              <option value="boarding">Boarding places</option>
            </select>
          </div>
          <div>
            <label htmlFor="sector" className={label}>Type of school</label>
            <select id="sector" name="sector" defaultValue={filters.sector ?? ""} className={field}>
              <option value="">Any</option>
              {SECTOR_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="maxfee" className={label}>Fees up to (a term)</label>
            <select id="maxfee" name="maxfee" defaultValue={filters.maxfee ?? ""} className={field}>
              <option value="">Any</option>
              {FEE_OPTIONS.map((fee) => (
                <option key={fee} value={fee}>{formatUsd(fee)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="curriculum" className={label}>Curriculum</label>
            <select id="curriculum" name="curriculum" defaultValue={filters.curriculum ?? ""} className={field}>
              <option value="">Any</option>
              {CURRICULUM_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </FilterPanel>
      </form>

      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filters on">
          {chips.map((chip) => (
            <li key={chip.key}>
              <Link
                href={schoolsHref(filters, { [chip.key]: undefined })}
                className="inline-flex items-center gap-1.5 rounded-full border border-brass/40 bg-white py-1 pl-3 pr-2 text-sm text-ink hover:border-brass"
              >
                {chip.text}
                <span aria-hidden="true" className="flex h-4 w-4 items-center justify-center rounded-full bg-ink/10 text-[0.7rem] leading-none">✕</span>
                <span className="sr-only">(remove)</span>
              </Link>
            </li>
          ))}
          {chips.length > 1 && (
            <li>
              <Link href={schoolsHref({ city, sort: filters.sort })} className="inline-flex py-1 text-sm text-granite underline hover:text-ink">
                Clear all
              </Link>
            </li>
          )}
        </ul>
      )}

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-[0.95rem] text-granite" aria-live="polite">
          {error
            ? "Schools couldn't be loaded just now. Refresh the page to try again."
            : `${schools.length} ${schools.length === 1 ? "school" : "schools"}${hasFilters ? (schools.length === 1 ? " matches" : " match") : ""}${city ? ` in ${city}` : ""}`}
        </p>
        {schools.length > 1 && (
          <SortSelect
            value={filters.sort ?? ""}
            hrefs={{ "": schoolsHref(filters, { sort: undefined }), fee: schoolsHref(filters, { sort: "fee" }) }}
          />
        )}
      </div>
      {all.some((s) => !s.verified) && (
        <p className="mt-1 text-sm text-granite">
          <span className="font-medium text-leaf">Verified</span> schools have confirmed their own details, fees and
          results. <span className="font-medium text-ink/80">Basic listings</span> come from public sources, so check
          with the school.
        </p>
      )}

      {filters.needs === "special" && (
        <p className="mt-3 max-w-2xl rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink/80">
          Schools for learners with special needs, and inclusive schools with special needs support. Each school page
          says which needs the school supports, in its own words. Talk to the school about your child before applying.
        </p>
      )}

      {schools.length > 0 ? (
        <>
        <div className="mt-4">
          <SchoolList schools={schools} />
        </div>
        {elsewhereByCity.length > 0 && (
          <div className="mt-6 rounded-2xl border border-line bg-white px-6 py-5">
            <ElsewhereLinks filters={filters} groups={elsewhereByCity} lead={`Also matching \u201c${filters.q}\u201d outside ${city}:`} />
          </div>
        )}
        </>
      ) : (
        !error && (
          <div className="mt-6 rounded-2xl border border-line bg-white p-8 sm:p-10">
            <h2 className="font-display text-[1.75rem] leading-tight text-ink">
              {all.length === 0
                ? "More schools are joining SchoolSpot"
                : city && elsewhereByCity.length > 0
                  ? `No matches in ${city}`
                  : "No schools match all of those"}
            </h2>
            {city && elsewhereByCity.length > 0 ? (
              <ElsewhereLinks filters={filters} groups={elsewhereByCity} lead="But we found" />
            ) : (
              <p className="mt-3 max-w-lg text-ink/75">
                {all.length === 0
                  ? "We add schools as they confirm their details with us."
                  : city
                    ? "Try a higher fee limit, remove one of the filters, or look in another city."
                    : "Try a higher fee limit, or remove one of the filters."}
              </p>
            )}
          </div>
        )
      )}

      {/* Links to the town and type pages, on the full list only so filtered results stay focused. */}
      {!city && !hasFilters && (
        <>
          <BrowseLinks id="by-type" title="Browse by type of school" links={categoryPages(all)} />
          <BrowseLinks id="by-town" title="Browse by town" links={cityPages(all)} />
        </>
      )}
    </div>
  );
}

function ElsewhereLinks({ filters, groups, lead }: { filters: SchoolFilters; groups: [string, number][]; lead: string }) {
  return (
    <div className="mt-3 text-ink/80 first:mt-0">
      <p>{lead}</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {groups.map(([name, count]) => (
          <li key={name}>
            <Link
              href={schoolsHref(filters, { city: name })}
              className="font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
            >
              {count} in {name} →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
