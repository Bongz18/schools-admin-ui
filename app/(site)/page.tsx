import type { Metadata } from "next";
import Link from "next/link";
import { publicSupabase } from "@/lib/supabaseServer";
import { BOARDING_LABELS, cityProvinces, FEE_OPTIONS, GENDER_LABELS, PUBLIC_STATUSES, SPECIAL_NEEDS_LABEL, forPublic, listFeeShort, formatUsd, locationLine } from "@/lib/schools";
import SchoolCrest from "@/components/site/SchoolCrest";
import SentenceChoice from "@/components/site/SentenceChoice";
import JsonLd from "@/components/site/JsonLd";
import { cityHref } from "@/lib/collections";
import { siteSchema } from "@/lib/schema";
import { VerifiedSeal } from "@/components/site/VerifiedBadge";
import { examRegistrationOpen } from "@/lib/examRegistration";
import { upcomingTerm } from "@/lib/schoolCalendar";
import {
  PREMIUM_CARD,
  PREMIUM_CORNER_BR,
  PREMIUM_CORNER_TL,
  PREMIUM_FRAME,
  PREMIUM_ROUNDEL,
  PREMIUM_SHEEN,
  PREMIUM_WATERMARK,
} from "@/components/site/premiumTheme";

export const revalidate = 60;

// The title and description come from app/layout.tsx.
export const metadata: Metadata = { alternates: { canonical: "/" } };

type FeaturedSchool = {
  id: string;
  slug: string | null;
  name: string;
  suburb: string | null;
  city: string | null;
  province: string | null;
  verified: boolean;
  status: string;
  gender: string | null;
  boarding: string | null;
  curriculum: string[] | null;
  fee_term_min_usd: number | null;
  fee_term_max_usd: number | null;
  fees_text: string | null;
};

async function getHomeData() {
  const { data } = await publicSupabase()
    .from("schools")
    .select("id,slug,name,suburb,city,province,verified,status,gender,boarding,curriculum,fee_term_min_usd,fee_term_max_usd,fees_text,updated_at")
    .in("status", PUBLIC_STATUSES)
    .order("verified", { ascending: false })
    .order("updated_at", { ascending: false });
  const schools = ((data ?? []) as unknown as FeaturedSchool[]).map(forPublic);
  const cityCounts = new Map<string, number>();
  for (const school of schools) if (school.city) cityCounts.set(school.city, (cityCounts.get(school.city) ?? 0) + 1);
  // Only schools that have confirmed their own details are shown on the home page.
  return { featured: schools.filter((s) => s.slug && s.verified).slice(0, 6), cityCounts, cityLinks: new Map(Array.from(cityCounts.keys(), (city) => [city, cityHref(schools, city)])), provinces: cityProvinces(schools), total: schools.length };
}

// Cities we are building listings for, in the order parents are most likely to look.
const LAUNCH_CITIES = ["Harare", "Bulawayo", "Gweru"];
const CITY_CARDS_SHOWN = 6;


const HERO_POINTS = ["Fees and exam results in one place", "Details confirmed by the schools", "Free for parents, no sign-up"];

export default async function HomePage() {
  const { featured, cityCounts, cityLinks, provinces, total } = await getHomeData();
  const nextTerm = upcomingTerm();
  const cityOptions = Array.from(new Set([...LAUNCH_CITIES, ...cityCounts.keys()])).sort();
  // Browse by city shows only cities that have published schools, and only once there are two or more,
  // so the home page never shows empty "More schools are joining" cards.
  const allCities = Array.from(new Set([...LAUNCH_CITIES, ...cityCounts.keys()])).filter((city) => (cityCounts.get(city) ?? 0) > 0);
  // Only the main cities show as cards (launch cities first, then the towns with the most schools), so the
  // home page doesn't turn into a long list of towns. The rest are one tap away on Find a school.
  const cities = [
    ...LAUNCH_CITIES.filter((city) => allCities.includes(city)),
    ...allCities.filter((city) => !LAUNCH_CITIES.includes(city)).sort((a, b) => (cityCounts.get(b) ?? 0) - (cityCounts.get(a) ?? 0)),
  ].slice(0, CITY_CARDS_SHOWN);
  const moreTowns = allCities.length - cities.length;

  return (
    <>
      <JsonLd data={siteSchema()} />
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
        <h1 className="max-w-3xl font-display text-[2.75rem] leading-[1.05] tracking-tight text-ink sm:text-[4.25rem]">
          Find the right school in Zimbabwe.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
          Fees, boarding, results and contacts for schools across the country.
        </p>
        <ul className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-7">
          {HERO_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-2.5 text-[0.98rem] font-medium text-ink/85">
              <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brass/20 ring-1 ring-brass/50">
                <span className="h-1.5 w-1.5 rounded-full bg-brass" />
              </span>
              {point}
            </li>
          ))}
        </ul>

        <form action="/schools" method="get" className="mt-10 max-w-4xl rounded-2xl border border-line bg-white p-7 shadow-[0_24px_50px_-34px_rgba(15,42,34,0.35)] sm:p-10">
          {/* The search reads as a sentence. Words and choices are laid out as one centred line
              with the same gap everywhere, wrapping neatly on small screens. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-4 font-display text-[1.45rem] leading-tight text-ink sm:gap-x-4 sm:text-[1.9rem]">
            <span>I&apos;m looking for</span>
            <SentenceChoice
              name="gender"
              label="Girls, boys or co-ed"
              placeholder="any type of"
              options={[
                { value: "girls", text: "a girls'" },
                { value: "boys", text: "a boys'" },
                { value: "coed", text: "a co-ed" },
              ]}
            />
            <SentenceChoice
              name="boarding"
              label="Day or boarding"
              placeholder="day or boarding"
              options={[
                { value: "day", text: "day" },
                { value: "boarding", text: "boarding" },
              ]}
            />
            <span>school in</span>
            <SentenceChoice
              name="city"
              label="City"
              placeholder="any city"
              options={cityOptions.map((city) => ({ value: city, text: city }))}
            />
            <span>with fees under</span>
            <SentenceChoice
              name="maxfee"
              label="Maximum fees per term"
              placeholder="any amount"
              options={FEE_OPTIONS.map((fee) => ({ value: String(fee), text: formatUsd(fee) }))}
            />
            <span>a term.</span>
          </div>
          {/* Learning support: same filter as on Find a school (?needs=special). Left unticked, it isn't sent. */}
          <label className="mt-8 inline-flex cursor-pointer items-center gap-3 text-[1rem] text-ink/85">
            <input
              type="checkbox"
              name="needs"
              value="special"
              className="h-5 w-5 shrink-0 cursor-pointer rounded border-ink/25 accent-leaf focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            />
            <span>
              Only show <span className="font-medium text-ink">{SPECIAL_NEEDS_LABEL.toLowerCase()}</span> schools
            </span>
          </label>
          <div className="mt-6">
            <button
              type="submit"
              className="rounded-full bg-leaf px-7 py-3 font-semibold text-white hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              Show me schools
            </button>
          </div>
        </form>

        <p className="mt-6 flex items-center gap-2.5 text-[0.95rem] text-granite">
          <VerifiedSeal className="h-5 w-5 shrink-0" />
          Schools with the gold seal have confirmed their own details with us.
        </p>

        {examRegistrationOpen() && (
          <div>
            <Link
              href="/guides/zimsec-2027#exam-registration"
              className="group mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-brass/40 bg-brass/10 px-4 py-2 text-[0.95rem] text-ink transition hover:border-brass/70"
            >
              <span className="font-semibold">Child in Grade 6, Form 3 or Lower 6?</span>
              <span className="text-leaf group-hover:underline">Check ZIMSEC registration before 31 December →</span>
            </Link>
          </div>
        )}

        {nextTerm && (
          <Link
            href="/school-term"
            className="group mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-brass/40 bg-brass/10 px-4 py-2 text-[0.95rem] text-ink transition hover:border-brass/70"
          >
            <span className="font-semibold">
              {nextTerm.term} {nextTerm.opensOn.slice(0, 4)} starts {nextTerm.opens.replace(/ \d{4}$/, "")}.
            </span>
            <span className="text-leaf group-hover:underline">Term dates and packing list →</span>
          </Link>
        )}
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured" className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span aria-hidden="true" className="block h-px w-10 bg-brass" />
              <h2 id="featured" className="mt-4 font-display text-[2rem] leading-tight tracking-tight text-ink sm:text-[2.35rem]">
                Verified schools
              </h2>
              <p className="mt-2 max-w-xl text-granite">These schools have confirmed their own fees and details.</p>
            </div>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((school) => {
              const tags = [
                school.gender ? GENDER_LABELS[school.gender] ?? school.gender : null,
                school.boarding ? BOARDING_LABELS[school.boarding] ?? school.boarding : null,
                school.curriculum && school.curriculum.length ? school.curriculum.join(" · ") : null,
              ].filter(Boolean) as string[];
              return (
                <li key={school.id}>
                  <Link
                    href={`/schools/${school.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_22px_44px_-26px_rgba(15,42,34,0.45)]"
                  >
                    <div className="flex items-center gap-4">
                      <SchoolCrest name={school.name} size="sm" verified={school.verified} />
                      <div className="min-w-0">
                        <p className="font-display text-[1.3rem] leading-snug text-ink group-hover:text-leaf">{school.name}</p>
                        <p className="text-sm text-granite">{locationLine(school)}</p>
                      </div>
                    </div>
                    {tags.length > 0 && (
                      <ul className="mb-6 mt-5 flex flex-wrap gap-2 text-[0.8rem]">
                        {tags.map((tag) => (
                          <li key={tag} className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-ink/75">{tag}</li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                      {(() => {
                        const fee = listFeeShort(school);
                        return (
                          <span className="whitespace-nowrap text-ink">
                            <span className="font-semibold">{fee.amount}</span>
                            {fee.suffix && <span className="ml-1 text-sm text-granite">{fee.suffix}</span>}
                          </span>
                        );
                      })()}
                      {school.verified ? (
                        <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-brass">
                          <VerifiedSeal className="h-4 w-4" /> Verified
                        </span>
                      ) : (
                        <span className="text-[0.8rem] text-granite">Basic listing</span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/schools"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
          >
            Browse all {total} schools →
          </Link>
        </section>
      )}

      {cities.length >= 2 && (
      <section aria-labelledby="cities" className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <span aria-hidden="true" className="block h-px w-10 bg-brass" />
        <h2 id="cities" className="mt-4 font-display text-[2rem] leading-tight tracking-tight text-ink sm:text-[2.35rem]">
          Browse by city
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {cities.map((city) => {
            const count = cityCounts.get(city) ?? 0;
            const region = provinces.get(city);
            const inner = (
              <>
                <span className={PREMIUM_FRAME} aria-hidden="true" />
                <span className={PREMIUM_SHEEN} aria-hidden="true" />
                <span className={PREMIUM_CORNER_TL} aria-hidden="true" />
                <span className={PREMIUM_CORNER_BR} aria-hidden="true" />
                <span aria-hidden="true" className={`${PREMIUM_WATERMARK} -bottom-9 right-6 text-[9rem]`}>
                  {city.charAt(0)}
                </span>
                {region && (
                  <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-brass">{region}</span>
                )}
                <span className="mt-2 block font-display text-[1.9rem] leading-none text-ink">{city}</span>
                <span aria-hidden="true" className="mt-4 block h-px w-8 bg-brass/50 transition-all duration-300 group-hover:w-14" />
                <span className="mt-4 flex items-center justify-between gap-3 text-sm">
                  <span className={count ? "font-semibold text-ink" : "text-granite"}>
                    {count ? `${count} ${count === 1 ? "school" : "schools"}` : "More schools are joining"}
                  </span>
                  {count > 0 && (
                    <span
                      aria-hidden="true"
                      className={`${PREMIUM_ROUNDEL} mr-3 h-9 w-9 group-hover:translate-x-1 group-hover:bg-brass group-hover:text-white`}
                    >
                      →
                    </span>
                  )}
                </span>
              </>
            );
            const cardClass = `${PREMIUM_CARD} px-7 pb-7 pt-8`;
            return (
              <li key={city}>
                {count ? (
                  <Link href={cityLinks.get(city) ?? "/schools"} className={cardClass}>
                    {inner}
                  </Link>
                ) : (
                  <div className={cardClass}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
        {moreTowns > 0 && (
          <Link
            href="/schools"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
          >
            See schools in {moreTowns} more {moreTowns === 1 ? "town" : "towns"} →
          </Link>
        )}
      </section>
      )}
    </>
  );
}
