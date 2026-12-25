import Link from "next/link";
import CompareToggle from "@/components/site/CompareToggle";
import SchoolCrest from "@/components/site/SchoolCrest";
import { VerifiedSeal } from "@/components/site/VerifiedBadge";
import { BOARDING_LABELS, GENDER_LABELS, SPECIAL_NEEDS_TAG, type School, listFeeShort, locationLine, schoolHref } from "@/lib/schools";

// The list of schools on Find a school and on the town and type pages.
export default function SchoolList({ schools }: { schools: School[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {schools.map((school) => (
        <li key={school.id} className="flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-5">
            <SchoolCrest name={school.name} size="sm" verified={school.verified} />
            <div className="min-w-0">
              <Link
                href={schoolHref(school)}
                className="font-display text-[1.6rem] leading-tight text-ink decoration-brass underline-offset-4 hover:underline"
              >
                {school.name}
              </Link>
              <p className="mt-1 text-[0.95rem] text-granite">
                {locationLine(school)}
                {school.verified ? (
                  <span className="ml-3 inline-flex items-center gap-1.5 align-middle text-sm font-medium text-leaf">
                    <VerifiedSeal className="h-4 w-4" />
                    Verified
                  </span>
                ) : (
                  <span className="ml-3 align-middle text-sm text-granite/80">Basic listing</span>
                )}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2 text-sm">
                {[
                  school.special_needs ? SPECIAL_NEEDS_TAG : null,
                  school.gender ? GENDER_LABELS[school.gender] ?? school.gender : null,
                  school.boarding ? BOARDING_LABELS[school.boarding] ?? school.boarding : null,
                  school.curriculum?.length ? school.curriculum.join(" · ") : null,
                ]
                  .filter((tag): tag is string => !!tag)
                  .map((tag) => (
                    <li key={tag} className="rounded-full border border-line bg-white px-3 py-0.5 text-ink/75">
                      {tag}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3 pl-16 sm:flex-col sm:items-end sm:justify-start sm:pl-0">
            {(() => {
              const fee = listFeeShort(school);
              return (
                <p className="whitespace-nowrap text-ink">
                  <span className="font-semibold">{fee.amount}</span>
                  {fee.suffix && <span className="ml-1 text-sm text-granite">{fee.suffix}</span>}
                </p>
              );
            })()}
            <CompareToggle schoolId={school.id} size="xs" />
          </div>
        </li>
      ))}
    </ul>
  );
}
