import type { Metadata } from "next";
import Link from "next/link";
import GuideSchema from "@/components/site/GuideSchema";
import GuideSchoolLinks from "@/components/site/GuideSchoolLinks";
import { formatGuideDate } from "@/lib/guides";

// Rebuilt hourly so the school counts stay current.
export const revalidate = 3600;

const UPDATED = "2026-12-28";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/o-level-subjects-2027" },
  title: "Is English Still Compulsory at O Level in Zimbabwe? 2027 Subjects",
  description:
    "Yes. The Ministry says English stays compulsory after a circular listed it as optional by mistake. What happened, which O Level subjects are required, and what to ask your child's school.",
};

const TIMELINE = [
  {
    date: "23 December 2026",
    text: "The Ministry's Permanent Secretary signed Circular 13 of 2026. It listed four compulsory subjects for Forms 1 to 4 and moved English to the optional list.",
  },
  {
    date: "25 December 2026, first reports",
    text: "News of the change was published, and a Ministry spokesman confirmed it. It drew strong public criticism.",
  },
  {
    date: "25 December 2026, later",
    text: "The Ministry issued a statement saying English is still compulsory, that listing it as optional was an administrative error, and that the listing should be disregarded.",
  },
  { date: "28 December 2026", text: "The date the Ministry promised a corrected circular. We had not found it, or any report of it being issued, when we last checked that evening." },
];

const SUBJECTS = [
  { subject: "English Language", status: "Compulsory, as confirmed by the Ministry on 25 December" },
  { subject: "Mathematics", status: "Compulsory" },
  { subject: "Combined Science", status: "Compulsory" },
  { subject: "Heritage Studies or History of Zimbabwe", status: "Compulsory" },
  { subject: "At least one indigenous language", status: "Compulsory" },
];

const UNKNOWN = [
  "Whether the rest of Circular 13 still stands. The reports we read of the Ministry's statement cover only English.",
  "The date the new subject rules start, and whether they apply to learners already in Forms 2 to 4.",
  "How many optional subjects learners can take now that English is back on the compulsory list.",
  "How schools without a teacher for an indigenous language are expected to manage.",
];

const QUESTIONS = [
  "Will every learner in Forms 1 to 4 still take English Language?",
  "Which indigenous languages do you teach, and can my child choose?",
  "How many subjects do most learners take, and how many exam fees should we plan for?",
  "Will the new rules change anything for learners already in Forms 2, 3 or 4?",
  "If you offer Cambridge, which ZIMSEC subjects will my child also take?",
];

const SOURCES = [
  {
    href: "https://www.heraldonline.co.zw/english-remains-compulsory-under-revised-curriculum-ministry/",
    label: "The Herald: English remains compulsory under revised curriculum (December 2026)",
  },
  {
    href: "https://newsday.co.zw/article/english-remains-compulsory-after-ministry-circular-error",
    label: "NewsDay: English remains compulsory after ministry circular error (28 December 2026)",
  },
  {
    href: "https://thezimbabwemail.com/main-headline/zimbabwe-government-executes-dramatic-u-turn-on-o-level-english-after-fierce-public-backlash-blaming-administrative-error/",
    label: "The Zimbabwe Mail: Government makes U-turn on O Level English (25 December 2026)",
  },
  {
    href: "https://www.heraldonline.co.zw/english-no-longer-compulsory-at-forms-one-to-four/",
    label: "The Herald: English no longer compulsory at Forms One to Four (25 December 2026, before the Ministry's correction)",
  },
  {
    href: "https://www.zimeye.net/2026/12/25/government-drops-english-as-compulsory-o-level-subject/",
    label: "ZimEye: Government drops English as compulsory O Level subject (25 December 2026, before the correction)",
  },
  { href: "https://www.uz.ac.zw/images/elms/uzundergrad.pdf", label: "University of Zimbabwe: undergraduate degree programmes and entry requirements" },
  { href: "https://www.nust.ac.zw/media/attachments/2025/01/11/undergraduate-advert-2025-final.pdf", label: "NUST: undergraduate advert 2025" },
  { href: "https://zou.ac.zw/wp-content/uploads/2024/08/zou-A4-advert-6-8-24.pdf", label: "Zimbabwe Open University: programmes advert, August 2024" },
];

const linkClass = "text-leaf underline decoration-leaf/30 underline-offset-4";

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-12 font-display text-[1.75rem] leading-tight text-ink">{children}</h2>;
}

export default function OLevelSubjects2027Guide() {
  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
      <GuideSchema slug="o-level-subjects-2027" />
      <Link href="/guides" className="text-sm font-semibold text-leaf underline decoration-leaf/30 underline-offset-4">
        ← All guides
      </Link>
      <h1 className="mt-6 font-display text-[2.3rem] leading-[1.08] tracking-tight text-ink sm:text-[3rem]">
        Is English still compulsory at O Level in Zimbabwe?
      </h1>
      <p className="mt-4 text-sm text-granite">Last checked {formatGuideDate(UPDATED)}. This is a developing story.</p>

      <div className="mt-8 rounded-2xl border border-brass/40 bg-brass/10 p-6 leading-relaxed text-ink/85">
        <p className="font-semibold text-ink">In short</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink">Yes.</span> On 25 December 2026 the Ministry said English Language is still
            compulsory in Forms 1 to 4.
          </li>
          <li>A circular signed two days earlier had listed English as optional. The Ministry called that an administrative error.</li>
          <li>A corrected circular was promised for 28 December. We have not found it yet, and we have not seen the first one ourselves.</li>
          <li>Don&apos;t change your child&apos;s subjects because of the first headlines. Wait for the school&apos;s advice.</li>
        </ul>
      </div>

      <GuideSchoolLinks title="Choosing a secondary school?" intro="See schools by type or town, with levels, exam boards and contact details." />

      <div className="text-[1.05rem] leading-relaxed text-ink/85">
        <H2>What happened</H2>
        <ol className="mt-4 space-y-3">
          {TIMELINE.map((item) => (
            <li key={item.date} className="rounded-xl border border-line bg-white px-5 py-4">
              <p className="font-semibold text-ink">{item.date}</p>
              <p className="mt-1">{item.text}</p>
            </li>
          ))}
        </ol>

        <H2>Compulsory subjects in Forms 1 to 4</H2>
        <p className="mt-4">This list combines news reports of the circular with the Ministry&apos;s statement on English. The corrected circular may change it.</p>
        <ul className="mt-4 space-y-3">
          {SUBJECTS.map((row) => (
            <li key={row.subject} className="rounded-xl border border-line bg-white px-5 py-3 sm:flex sm:justify-between sm:gap-6">
              <span className="block font-semibold text-ink">{row.subject}</span>
              <span className="block sm:text-right">{row.status}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          Circular 13 also said learners could add up to eight optional subjects, for a maximum of 12. That is a limit, not a
          target.
        </p>

        <H2>Other changes in the circular</H2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink">Indigenous languages:</span> the first national exams to include them across
            all schools are planned for 2028.
          </li>
          <li>
            <span className="font-semibold text-ink">Forms 5 and 6:</span> three subjects are recommended, with a maximum of four.
          </li>
          <li>
            <span className="font-semibold text-ink">Grades 3 to 7:</span> English stays among the six subjects taught.
          </li>
          <li>
            <span className="font-semibold text-ink">Projects:</span> one school-based project per subject each year.
          </li>
          <li>
            <span className="font-semibold text-ink">Which schools:</span> the rules cover government and private schools,
            independent colleges and trust schools.
          </li>
        </ul>

        <H2>Why O Level English still matters</H2>
        <p className="mt-4">
          Whatever the school rules say, universities set their own entry requirements. Published requirements from the University
          of Zimbabwe, NUST and the Zimbabwe Open University ask for O Level English Language for many of their degrees. Always check
          the current requirements for the course your child has in mind.
        </p>

        <H2>What we don&apos;t know yet</H2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {UNKNOWN.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <H2>What to ask your school</H2>
        <ul className="mt-4 space-y-3">
          {QUESTIONS.map((question) => (
            <li key={question} className="rounded-xl border border-line bg-white px-5 py-3">
              {question}
            </li>
          ))}
        </ul>
        <p className="mt-4">
          From 2027 every school must also enter learners for ZIMSEC.{" "}
          <Link href="/guides/zimsec-2027" className={linkClass}>
            Read our ZIMSEC 2027 guide
          </Link>
          .
        </p>

        <H2>Where this information comes from</H2>
        <ul className="mt-4 space-y-2 text-[0.98rem]">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 rounded-xl bg-paper p-5 text-sm text-granite ring-1 ring-line">
          SchoolSpot Zimbabwe is an independent directory, not part of the Ministry of Primary and Secondary Education or ZIMSEC.
          This guide summarises news reports and is not official advice. Always confirm subject choices with your child&apos;s
          school.
        </p>
      </div>
    </article>
  );
}
