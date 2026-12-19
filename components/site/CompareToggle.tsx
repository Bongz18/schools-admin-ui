"use client";

import { toast } from "react-hot-toast";
import { COMPARE_LIMIT, useCompareList } from "@/lib/compare";
import { trackSchoolEvent } from "@/lib/track";

export default function CompareToggle({ schoolId, size = "sm" }: { schoolId: string; size?: "xs" | "sm" | "md" }) {
  const { ids, add, remove } = useCompareList();
  const selected = ids.includes(schoolId);

  const handleClick = () => {
    if (selected) {
      remove(schoolId);
      return;
    }
    if (!add(schoolId)) {
      toast.error(`You can compare up to ${COMPARE_LIMIT} schools. Remove one first.`);
      return;
    }
    trackSchoolEvent(schoolId, "compare_add");
  };

  // One button everywhere on the site: a small "+ Compare" in the brand green, on one line.
  // Once added it turns pale green with a tick and reads "Added". The size prop is kept so older
  // calls still work; "md" is just a touch larger for the school page header.
  const pad = size === "md" ? "px-4 py-2 text-[0.95rem]" : "px-3.5 py-1.5 text-sm";
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={selected}
      aria-label={selected ? "Added to compare" : "Add to compare"}
      className={`${pad} inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf ${
        selected
          ? "border-leaf/30 bg-leaf-soft text-leaf hover:border-leaf"
          : "border-leaf bg-leaf text-white shadow-[0_6px_16px_-8px_rgba(18,48,31,0.6)] hover:bg-leaf-dark"
      }`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3 shrink-0">
        {selected ? (
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </svg>
      {selected ? "Added" : "Compare"}
    </button>
  );
}
