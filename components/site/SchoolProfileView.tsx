import type { ExamResult, School } from "@/lib/schools";
import { parsePhones } from "@/lib/phones";
import { BOARDING_LABELS, GENDER_LABELS, TYPE_LABELS, activeNotice, locationLine } from "@/lib/schools";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import type { Crumb } from "@/lib/schema";
import AwardsSection from "@/components/site/AwardsSection";
import NoticeBanner from "@/components/site/NoticeBanner";
import ListingDisclaimer, { IndependentListingNote } from "@/components/site/ListingDisclaimer";
import CompareToggle from "@/components/site/CompareToggle";
import ExamResultsSection from "@/components/site/ExamResultsSection";
import FeesSection from "@/components/site/FeesSection";
import SchoolCrest from "@/components/site/SchoolCrest";
import HighlightList from "@/components/site/HighlightList";
import SocialLinks from "@/components/site/SocialLinks";
import SubjectsSection from "@/components/site/SubjectsSection";
import RequirementsSection from "@/components/site/RequirementsSection";
import VerifiedBadge from "@/components/site/VerifiedBadge";
import { BasicListingFeesResults, ClaimListingPanel } from "@/components/site/BasicListingPanels";
import { sectionClass } from "@/lib/ui";
import SectionTitle from "@/components/site/SectionTitle";


// Highlights shown before "Show all": enough to give a feel for the school without a long list on phones.
const HIGHLIGHTS_SHOWN = 4;

// The body of a school profile. Used by the public page, the admin preview and the school's private preview link.
export default function SchoolProfileView({
  school,
  results = [],
  basic = false,
  publicPage = false,
  crumbs,
  children,
}: {
  school: School;
  results?: ExamResult[];
  /** A basic listing on the public site: fees are replaced by a note and the school is invited to verify. */
  basic?: boolean;
  /** The public school page: empty facts are left out, and on phones the sidebar skips the phone, email and
   *  website already shown in the Contact panel just above it. Previews keep "Not listed yet" so gaps show. */
  publicPage?: boolean;
  /** "Home › Find a school › Harare › …" on the public page only. */
  crumbs?: Crumb[];
  children?: React.ReactNode;
}) {
  const pupils = school.gender
    ? `${GENDER_LABELS[school.gender] ?? school.gender}${school.gender_note ? ` (${school.gender_note})` : ""}`
    : null;
  const keyFacts: { label: string; value: string | null }[] = [
    { label: "Levels", value: school.levels },
    { label: "Pupils", value: pupils },
    { label: "Day or boarding", value: school.boarding ? BOARDING_LABELS[school.boarding] ?? school.boarding : null },
    { label: "Curriculum", value: school.curriculum && school.curriculum.length ? school.curriculum.join(", ") : null },
  ];
  const about: { label: string; value: string | null }[] = [
    { label: "Type of school", value: school.school_type ? TYPE_LABELS[school.school_type] ?? school.school_type : null },
    { label: "Religious ethos", value: school.religion },
    { label: "Founded", value: school.founded },
    { label: "Location", value: locationLine(school) },
  ];

  const notice = activeNotice(school.notice);
  const awards = (school.awards ?? []).filter((award) => award && award.title);

  const website = school.website ? (school.website.startsWith("http") ? school.website : `https://${school.website}`) : null;
  const websiteLabel = school.website?.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const contactRows: { label: string; value: React.ReactNode; inPanel?: boolean }[] = [];
  // Full address: street, then area and city (e.g. "70 S.V. Muzenda Street, Causeway, Harare").
  if (school.address) {
    const fullAddress = [school.address, school.suburb, school.city].filter(Boolean).join(", ");
    contactRows.push({ label: "Address", value: fullAddress });
  }
  const phoneGroups = parsePhones(school.phone);
  if (phoneGroups.length)
    contactRows.push({
      label: "Phone",
      inPanel: true,
      value: (
        <span className="mt-1 block space-y-2">
          {phoneGroups.map((group, i) => (
            <span key={i} className="block">
              {(group.label || group.note) && (
                <span className="block text-[0.78rem] text-granite">
                  {[group.label, group.note && (group.label ? `(${group.note})` : group.note)].filter(Boolean).join(" ")}
                </span>
              )}
              {group.numbers.map((number, j) =>
                number.href ? (
                  <a
                    key={j}
                    href={number.href}
                    className="block w-fit whitespace-nowrap tabular-nums underline decoration-line underline-offset-4 hover:decoration-leaf"
                  >
                    {number.display}
                  </a>
                ) : (
                  <span key={j} className="block whitespace-nowrap tabular-nums">{number.display}</span>
                ),
              )}
            </span>
          ))}
        </span>
      ),
    });
  if (school.email)
    contactRows.push({
      label: "Email",
      inPanel: true,
      value: <a href={`mailto:${school.email}`} className="break-all underline decoration-line underline-offset-4 hover:decoration-leaf">{school.email}</a>,
    });
  for (const contact of school.contacts ?? []) {
    contactRows.push({
      label: contact.label,
      value: <a href={`mailto:${contact.email}`} className="break-all underline decoration-line underline-offset-4 hover:decoration-leaf">{contact.email}</a>,
    });
  }
  if (website)
    contactRows.push({
      label: "Website",
      inPanel: true,
      value: (
        <a href={website} target="_blank" rel="noopener noreferrer" className="break-all underline decoration-line underline-offset-4 hover:decoration-leaf">
          {websiteLabel}
        </a>
      ),
    });

  return (
    <article className="pb-24">
      <IndependentListingNote school={school} />
      <header className="border-b border-line bg-white">
        <div className={`mx-auto max-w-6xl px-5 pb-10 sm:px-8 ${crumbs ? "pt-6" : "pt-12 sm:pt-16"}`}>
          {crumbs && <Breadcrumbs crumbs={crumbs} className="mb-8 sm:mb-10" />}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <SchoolCrest name={school.name} verified={school.verified} />
            <div className="min-w-0">
              <p className="text-[0.95rem] text-granite">{locationLine(school)}</p>
              <h1 className="mt-1 font-display text-[2.4rem] leading-[1.08] tracking-tight text-ink sm:text-[3.4rem]">
                {school.name}
              </h1>
              <div className="mt-4">
                <VerifiedBadge verified={school.verified} verifiedAt={school.verified_at} basic={basic} />
              </div>
            </div>
          </div>

          {school.description && (
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink/80">{school.description}</p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CompareToggle schoolId={school.id} size="md" />
            {children && (
              <a
                href="#contact"
                className="rounded-full px-4 py-2 text-sm font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
              >
                Contact the school
              </a>
            )}
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-8 lg:grid-cols-4 lg:divide-x lg:divide-line [&>div]:lg:pl-6 [&>div:first-child]:lg:pl-0">
            {keyFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[0.8rem] font-semibold text-leaf">{fact.label}</dt>
                <dd className={`mt-1.5 leading-snug ${fact.value ? "font-display text-[1.2rem] text-ink" : "text-granite/70"}`}>
                  {fact.value ?? "Not listed yet"}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {notice && (
        <div className="mx-auto mt-10 max-w-6xl px-5 sm:px-8">
          <NoticeBanner notice={notice} />
        </div>
      )}

      <div className="mx-auto mt-12 grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0">
          {awards.length > 0 && (
            <div className={sectionClass}>
              <AwardsSection awards={awards} />
            </div>
          )}

          {basic ? <BasicListingFeesResults schoolName={school.name} /> : <FeesSection school={school} />}

          {school.highlights && school.highlights.length > 0 && (
            <section aria-labelledby="highlights" className={`${sectionClass} rounded-2xl bg-leaf-dark p-7 sm:p-10`}>
              <SectionTitle id="highlights" title="Highlights" lede={school.verified ? "What sets the school apart, in its own words." : "What sets the school apart, from public sources."} light rule={false} />
              <HighlightList items={school.highlights.slice(0, HIGHLIGHTS_SHOWN)} className="mt-6" />
              {school.highlights.length > HIGHLIGHTS_SHOWN && (
                <details className="group">
                  <summary className="mt-4 inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-brass/50 px-4 py-2 text-sm font-semibold text-white hover:border-brass group-open:hidden [&::-webkit-details-marker]:hidden">
                    Show all {school.highlights.length} highlights
                    <span aria-hidden="true" className="text-brass">↓</span>
                  </summary>
                  <HighlightList items={school.highlights.slice(HIGHLIGHTS_SHOWN)} className="mt-2" />
                </details>
              )}
            </section>
          )}

          <SubjectsSection groups={school.subjects ?? []} verified={school.verified} />

          <RequirementsSection sections={school.requirements ?? []} verified={school.verified} />

          {!basic && <ExamResultsSection results={results} />}

          <section aria-labelledby="about" className={sectionClass}>
            <SectionTitle id="about" title="About the school" />
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {about.filter((fact) => !publicPage || fact.value).map((fact) => (
                <div key={fact.label} className="grid grid-cols-[9.5rem_1fr] gap-4 py-3">
                  <dt className="text-[0.9rem] font-semibold text-leaf">{fact.label}</dt>
                  <dd className={fact.value ? "text-ink" : "text-granite/70"}>{fact.value ?? "Not listed yet"}</dd>
                </div>
              ))}
            </dl>
          </section>

          {children}

          {basic && <ClaimListingPanel schoolName={school.name} />}
        </div>

        {/* On phones the public page hides this box when it would only repeat the Contact panel. */}
        <aside
          className={`lg:sticky lg:top-8 lg:self-start ${
            publicPage && !contactRows.some((row) => !row.inPanel) && !(school.social_links ?? []).length ? "hidden lg:block" : ""
          }`}
        >
          <div className="rounded-2xl border border-line bg-white p-6">
            <span aria-hidden="true" className="block h-px w-8 bg-brass" />
            <h2 className="mt-3 font-display text-[1.5rem] leading-tight text-ink">
              {publicPage ? (
                <>
                  <span className="lg:hidden">More contact details</span>
                  <span className="hidden lg:inline">Contact the school</span>
                </>
              ) : (
                "Contact the school"
              )}
            </h2>
            {contactRows.length ? (
              <dl className="mt-5 space-y-4 text-[0.95rem]">
                {contactRows.map((row, index) => (
                  <div key={index} className={publicPage && row.inPanel ? "hidden lg:block" : undefined}>
                    <dt className="text-[0.8rem] font-semibold text-leaf">{row.label}</dt>
                    <dd className="mt-0.5 text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-[0.95rem] text-granite">We don&apos;t have contact details for this school yet.</p>
            )}
            <SocialLinks links={school.social_links ?? []} />
          </div>
        </aside>
      </div>

      <ListingDisclaimer school={school} />
    </article>
  );
}
