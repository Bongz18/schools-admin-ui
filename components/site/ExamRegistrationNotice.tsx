import { examRegistrationOpen } from "@/lib/examRegistration";

const SOURCES = [
  {
    href: "https://www.thezimbabwean.co/2026/12/zimsec-sets-december-31-deadline-for-2027-examination-candidate-registration/",
    label: "The Zimbabwean, 16 December",
  },
  {
    href: "https://www.myzimbabwe.co.zw/news/193307-exam-fees-update-zimsec-sparks-holiday-chaos-as-schools-summon-parents-over-2027-exam-registration-before-31-december.html",
    label: "My Zimbabwe, 19 December (fees)",
  },
];

// Time-limited notice on the ZIMSEC guide. Disappears after the registration closing date.
export default function ExamRegistrationNotice() {
  if (!examRegistrationOpen()) return null;
  return (
    <section
      id="exam-registration"
      aria-labelledby="exam-registration-title"
      className="mt-8 scroll-mt-24 rounded-2xl border border-brass/45 border-l-4 border-l-brass bg-white p-6 leading-relaxed text-ink/85"
    >
      <h2 id="exam-registration-title" className="font-display text-[1.5rem] leading-tight text-ink">
        Writing ZIMSEC exams in 2027? Check with your school before 31 December
      </h2>
      <p className="mt-3">
        ZIMSEC has told exam centres to register their 2027 candidates by the end of December 2026, according to news
        reports. This covers learners who are now in:
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        <li>Grade 6, for Grade 7 exams in 2027</li>
        <li>Form 3, for O Level in November 2027</li>
        <li>Lower 6, for A Level in November 2027</li>
      </ul>
      <p className="mt-4 font-semibold text-ink">What to do</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Contact the school now and ask whether your child has been registered. Many schools are closed for the holidays.</li>
        <li>Check that the name and date of birth match the birth certificate or ID exactly.</li>
        <li>Subject choices can reportedly still be changed later.</li>
        <li>No exam fees are due yet. The 2027 fees have not been announced, according to one news report.</li>
      </ul>
      <p className="mt-4">
        Private candidates, learners rewriting exams and June 2027 candidates are not part of this round. If your
        child&apos;s school only offers Cambridge, ask the school whether this applies.
      </p>
      <p className="mt-4 text-sm text-granite">
        Added 21 December 2026 from news reports; we have not seen the ZIMSEC circular itself. Sources:{" "}
        {SOURCES.map((source, i) => (
          <span key={source.href}>
            {i > 0 && "; "}
            <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-leaf underline decoration-leaf/30 underline-offset-4">
              {source.label}
            </a>
          </span>
        ))}
        .
      </p>
    </section>
  );
}
