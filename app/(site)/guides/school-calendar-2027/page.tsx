import type { Metadata } from "next";
import Link from "next/link";
import GuideSchoolLinks from "@/components/site/GuideSchoolLinks";
import GuideSchema from "@/components/site/GuideSchema";
import { formatGuideDate } from "@/lib/guides";
import { CALENDAR_IMAGE, CALENDAR_PDF, TERMS_2027 as TERMS } from "@/lib/schoolCalendar";

// Rebuilt hourly so the school counts stay current.
export const revalidate = 3600;

const UPDATED = "2026-12-25";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/school-calendar-2027" },
  title: "2027 School Calendar Zimbabwe: Term Dates & Free Printable PDF",
  description:
    "Schools open on Tuesday 12 January 2027. Get a free one-page calendar with all three terms, school holidays and public holidays marked, ready to print or share on WhatsApp.",
};

const HOLIDAYS = [
  { label: "After Term 1", dates: "26 March – 3 May 2027" },
  { label: "After Term 2", dates: "6 August – 6 September 2027" },
  { label: "After Term 3", dates: "3 December 2027 – 10 January 2028" },
];

// Public holidays that fall in term time, when schools close for the day.
const TERM_TIME_HOLIDAYS = [
  { label: "Youth Day holiday", dates: "Monday 22 February" },
  { label: "Africa Day", dates: "Tuesday 25 May" },
  { label: "Munhumutapa Day", dates: "Wednesday 15 September" },
];

const QUESTIONS = [
  "Does the school follow the national calendar, or set its own term dates?",
  "When do boarders need to arrive, and when can they go home?",
  "When are fees for each term due?",
  "Are there any extra days off, such as a mid-term break or sports day?",
];

const SOURCES = [
  {
    href: "https://www.thezimbabwean.co/2026/10/2027-school-calendar-released-first-term-commences-on-12-january/",
    label: "The Zimbabwean (Pindula News): 2027 school calendar released (7 October 2026)",
  },
  {
    href: "https://www.zimbabwesituation.com/news/ministry-disowns-2027-school-calendar-with-misspelt-month-names/",
    label: "Zimbabwe Situation: Ministry disowns 2027 school calendar with misspelt month names (20 December 2026)",
  },
  {
    href: "https://www.africaupdates.com/news/zimbabwe-declares-munhumutapa-day-september-15-a-public-holiday-reviving-debate-over-history-and-politics-n1608/2026/09/10",
    label: "Africa Updates: Munhumutapa Day declared a public holiday (10 September 2026)",
  },
  { href: "https://publicholidays.africa/zimbabwe/2027-dates/", label: "PublicHolidays.africa: Zimbabwe public holidays 2027" },
  { href: "https://www.heraldonline.co.zw/2027-school-calendar-out/", label: "The Herald: 2027 school calendar out" },
];

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-12 font-display text-[1.75rem] leading-tight text-ink">{children}</h2>;
}

export default function SchoolCalendar2027Guide() {
  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
      <GuideSchema slug="school-calendar-2027" />
      <Link href="/guides" className="text-sm font-semibold text-leaf underline decoration-leaf/30 underline-offset-4">
        ← All guides
      </Link>
      <h1 className="mt-6 font-display text-[2.3rem] leading-[1.08] tracking-tight text-ink sm:text-[3rem]">
        2027 school calendar: term dates for Zimbabwe
      </h1>
      <p className="mt-4 text-sm text-granite">Last checked {formatGuideDate(UPDATED)}</p>

      <div className="mt-8 rounded-2xl border border-brass/40 bg-brass/10 p-6 leading-relaxed text-ink/85">
        <p className="font-semibold text-ink">In short</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Schools open for 2027 on Tuesday 12 January.</li>
          <li>Three terms, with 181 school days in total. The year ends on Thursday 2 December 2027.</li>
          <li>Schools reopen for 2028 on Tuesday 11 January 2028.</li>
        </ul>
      </div>

      <div className="mt-6 flex items-center gap-5 rounded-2xl border border-line bg-white p-5 sm:gap-7 sm:p-6">
        <a href={CALENDAR_PDF} target="_blank" rel="noopener" className="block w-24 shrink-0 overflow-hidden rounded-lg border border-line sm:w-32">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CALENDAR_IMAGE} alt="One-page 2027 school calendar for Zimbabwe with term dates and public holidays marked" width={993} height={1404} className="h-auto w-full" />
        </a>
        <div>
          <h2 className="font-display text-[1.4rem] leading-tight text-ink">Free printable calendar</h2>
          <p className="mt-2 text-ink/75">The whole year on one A4 page. Print it for the fridge or share it with other parents.</p>
          <a
            href={CALENDAR_PDF}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex rounded-full bg-leaf px-5 py-2.5 font-semibold text-white hover:bg-leaf-dark"
          >
            Open the PDF
          </a>
        </div>
      </div>

      <GuideSchoolLinks title="Still choosing a school for 2027?" intro="See schools by type or town, with levels, exam boards and contact details." />

      <div className="text-[1.05rem] leading-relaxed text-ink/85">
        <H2>Term dates</H2>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[30rem] text-left text-[0.98rem]">
            <thead className="border-b border-line bg-paper text-sm text-granite">
              <tr>
                <th className="px-5 py-3 font-semibold">Term</th>
                <th className="px-5 py-3 font-semibold">Opens</th>
                <th className="px-5 py-3 font-semibold">Closes</th>
                <th className="px-5 py-3 text-right font-semibold">School days</th>
              </tr>
            </thead>
            <tbody>
              {TERMS.map((row) => (
                <tr key={row.term} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-semibold text-ink">{row.term}</td>
                  <td className="px-5 py-3">{row.opens}</td>
                  <td className="px-5 py-3">{row.closes}</td>
                  <td className="px-5 py-3 text-right">{row.days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          The dates were announced by the Ministry of Primary and Secondary Education. Its Permanent Secretary, Moses Mhike,
          asked parents, teachers and learners to note them and plan ahead.
        </p>

        <H2>School holidays</H2>
        <ul className="mt-4 space-y-3">
          {HOLIDAYS.map((holiday) => (
            <li key={holiday.label} className="flex flex-wrap justify-between gap-x-6 rounded-xl border border-line bg-white px-5 py-3">
              <span className="font-semibold text-ink">{holiday.label}</span>
              <span>{holiday.dates}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          These are the days between the published closing and opening dates. Easter falls in the first holiday (Good Friday is
          26 March 2027).
        </p>

        <H2>Public holidays in term time</H2>
        <p className="mt-4">Schools close on these days. They are already left out of the school day totals above.</p>
        <ul className="mt-4 space-y-3">
          {TERM_TIME_HOLIDAYS.map((holiday) => (
            <li key={holiday.label} className="flex flex-wrap justify-between gap-x-6 rounded-xl border border-line bg-white px-5 py-3">
              <span className="font-semibold text-ink">{holiday.label}</span>
              <span>{holiday.dates}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          Munhumutapa Day became a public holiday in September 2026, so some older lists leave it out. The printable calendar
          shows every public holiday in 2027.
        </p>

        <H2>Good to know</H2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>
            In December 2026 the Ministry warned about an unauthorised 2027 calendar being shared on social media, with spelling
            mistakes and other errors. Our printable calendar is made by SchoolSpot. It is not the Ministry&apos;s official
            document.
          </li>
          <li>
            These dates come from news reports of the Ministry&apos;s announcement. We have not yet seen the Ministry&apos;s
            circular itself, and will update this guide if any date changes.
          </li>
          <li>
            Government and council schools follow the national calendar. Private and trust schools often keep similar dates, but
            some set their own, especially for boarders and Cambridge exam classes.
          </li>
          <li>
            2027 is also the first year that ZIMSEC is compulsory for every school.{" "}
            <Link href="/guides/zimsec-2027" className="text-leaf underline decoration-leaf/30 underline-offset-4">
              Read our ZIMSEC 2027 guide
            </Link>
            .
          </li>
        </ul>

        <H2>What to ask your school</H2>
        <ul className="mt-4 space-y-3">
          {QUESTIONS.map((question) => (
            <li key={question} className="rounded-xl border border-line bg-white px-5 py-3">
              {question}
            </li>
          ))}
        </ul>
        <p className="mt-4">Each school&apos;s page on SchoolSpot has its email and phone so you can ask directly.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/schools" className="rounded-full bg-leaf px-7 py-3 font-semibold text-white hover:bg-leaf-dark">
            Find a school
          </Link>
          <Link href="/compare" className="font-semibold text-leaf underline decoration-leaf/30 underline-offset-4">
            Compare schools
          </Link>
        </div>

        <H2>Where this information comes from</H2>
        <ul className="mt-4 space-y-2 text-[0.98rem]">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-leaf underline decoration-leaf/30 underline-offset-4">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 rounded-xl bg-paper p-5 text-sm text-granite ring-1 ring-line">
          SchoolSpot Zimbabwe is an independent directory, not part of the Ministry of Primary and Secondary Education. This
          guide summarises public announcements and is not official advice. Always confirm dates with your child&apos;s school.
        </p>
      </div>
    </article>
  );
}
