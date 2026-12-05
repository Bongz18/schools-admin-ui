import type { SubjectGroup } from "@/lib/schools";
import SectionTitle from "@/components/site/SectionTitle";
import { sectionClass } from "@/lib/ui";

// "Subjects offered": each group (Arts, Sciences, ...) is a white card with a brass rule, a
// Caslon heading and the subjects as quiet pills. A list with no group name shows as one card.
export default function SubjectsSection({ groups, verified }: { groups: SubjectGroup[]; verified: boolean }) {
  const shown = groups.filter((g) => g && Array.isArray(g.subjects) && g.subjects.length);
  if (!shown.length) return null;
  const total = shown.reduce((sum, g) => sum + g.subjects.length, 0);

  return (
    <section aria-labelledby="subjects" className={sectionClass}>
      <SectionTitle
        id="subjects"
        title="Subjects offered"
        lede={`${total} subject${total === 1 ? "" : "s"}${verified ? ", as listed by the school." : ", from the school's published information."}`}
      />
      <div className={`mt-6 grid gap-4 ${shown.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {shown.map((g, index) => (
          <div key={index} className="rounded-2xl border border-line bg-white p-6">
            {g.group && (
              <>
                <span aria-hidden="true" className="block h-px w-8 bg-brass" />
                <h3 className="mt-3 font-display text-[1.35rem] leading-tight text-ink">{g.group}</h3>
              </>
            )}
            <ul className={`flex flex-wrap gap-2 ${g.group ? "mt-4" : ""}`}>
              {g.subjects.map((subject) => (
                <li
                  key={subject}
                  className="rounded-full border border-line bg-paper px-3 py-1 text-[0.9rem] leading-snug text-ink/85"
                >
                  {subject}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
