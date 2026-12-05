import type { RequirementSection } from "@/lib/schools";
import SectionTitle from "@/components/site/SectionTitle";
import { sectionClass } from "@/lib/ui";

// "Uniform and what to bring": each list (school uniform, sports wear, stationery, practical
// subjects) is a white card that opens and closes, so long lists don't crowd the page. The first
// card starts open. Parts (e.g. Forms 1–4 / Forms 5 & 6) sit side by side on wider screens.
export default function RequirementsSection({ sections, verified }: { sections: RequirementSection[]; verified: boolean }) {
  const shown = sections
    .map((sec) => ({ ...sec, parts: (sec.parts ?? []).filter((p) => p && p.items && p.items.length) }))
    .filter((sec) => sec.title && sec.parts.length);
  if (!shown.length) return null;

  return (
    <section aria-labelledby="requirements" className={sectionClass}>
      <SectionTitle
        id="requirements"
        title="Uniform and what to bring"
        lede={verified ? "As listed by the school. Check with the school before buying." : "From the school's published lists. Check with the school before buying."}
      />
      <div className="mt-6 space-y-3">
        {shown.map((sec, index) => (
          <details key={index} open={index === 0} className="group rounded-2xl border border-line bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block font-display text-[1.35rem] leading-tight text-ink">{sec.title}</span>
                {sec.note && <span className="mt-1 block text-[0.9rem] text-granite">{sec.note}</span>}
              </span>
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brass/50 text-brass transition-transform duration-300 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className={`grid gap-6 border-t border-line px-6 py-5 ${sec.parts.length > 1 ? "md:grid-cols-2" : ""}`}>
              {sec.parts.map((part, i) => (
                <div key={i} className="min-w-0">
                  {part.heading && <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-leaf">{part.heading}</p>}
                  <ul className={`space-y-1.5 text-[0.95rem] leading-relaxed text-ink/85 ${part.heading ? "mt-3" : ""}`}>
                    {part.items.map((item, j) => (
                      <li key={j} className="flex gap-3">
                        <span aria-hidden="true" className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-brass" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
