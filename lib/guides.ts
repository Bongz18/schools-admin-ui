// Parent guides shown at /guides. Add new guides here, newest first.
export type GuideSummary = {
  slug: string;
  title: string;
  summary: string;
  updated: string; // ISO date the facts were last checked
  topics?: "school-term"[]; // extra pages the guide is listed on, e.g. the School term page
};

export const GUIDES: GuideSummary[] = [
  {
    slug: "o-level-subjects-2027",
    title: "Is English still compulsory at O Level in Zimbabwe?",
    summary:
      "A December circular listed English as optional, then the Ministry was reported to have said it stays compulsory. What happened, which subjects are required, and what to ask your school.",
    updated: "2026-12-25",
  },
  {
    slug: "grade-7-results-2026",
    title: "Grade 7 results 2026: what to do next for Form 1",
    summary:
      "The 2026 Grade 7 results are out (50.94% pass rate). How to get your child's result slip, how Form 1 places are decided, eMAP boarding applications before 31 December, and what to ask secondary schools.",
    updated: "2026-12-07",
    topics: ["school-term"],
  },
  {
    slug: "emap-form-1-2027",
    title: "How to apply for Form 1 boarding places on eMAP (2027)",
    summary:
      "eMAP is expected to close on 31 December 2026. Key dates, how the school choices work, what you need before you start, and what to do if your child isn't placed for Form 1 boarding in 2027.",
    updated: "2026-12-07",
  },
  {
    slug: "boarding-packing-list",
    title: "Boarding school packing list for Zimbabwe",
    summary:
      "A printable checklist for new boarders: trunks and padlocks, bedding, uniform, toiletries, groceries and tuck, plus the items schools usually ban and what to ask before you shop.",
    updated: "2026-11-22",
    topics: ["school-term"],
  },
  {
    slug: "school-calendar-2027",
    title: "2027 school calendar: term dates for Zimbabwe",
    summary:
      "When schools open and close in 2027, school and public holidays, and how many school days each term has. With a free one-page calendar to print.",
    updated: "2026-12-25",
    topics: ["school-term"],
  },
  {
    slug: "zimsec-2027",
    title: "ZIMSEC from 2027: what it means for your child",
    summary:
      "Every school must register learners for ZIMSEC from 2027, and Cambridge becomes an extra that schools need permission to offer. What we know, what we don't yet, and what to ask your school.",
    updated: "2026-11-20",
  },
];

export function formatGuideDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
