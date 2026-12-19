"use client";

import { useRouter } from "next/navigation";

// Small "Sort" dropdown next to the results count. Changing it reloads the list with the
// same search and filters.
export default function SortSelect({ value, hrefs }: { value: string; hrefs: Record<string, string> }) {
  const router = useRouter();
  return (
    <label className="flex shrink-0 items-center gap-2 text-sm text-granite">
      Sort
      <select
        value={value}
        onChange={(event) => router.push(hrefs[event.target.value] ?? hrefs[""], { scroll: false })}
        className="rounded-lg border border-ink/15 bg-white py-1.5 pl-2.5 pr-7 text-sm font-medium text-ink focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
      >
        <option value="">Name</option>
        <option value="fee">Lowest fees</option>
      </select>
    </label>
  );
}
