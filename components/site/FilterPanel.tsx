"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// The "Filters" button on Find a school. On phones the filters open as a sheet from the bottom
// of the screen; from tablet width they open as a card under the button. The fields stay inside
// the page's search form, so the search box and the filters are always sent together.
export default function FilterPanel({
  activeCount,
  clearHref,
  children,
}: {
  activeCount: number;
  clearHref: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Leave empty choices out of the web address, so it reads /schools?city=Gweru&gender=girls
  // rather than listing every filter with no value.
  useEffect(() => {
    const form = buttonRef.current?.form;
    if (!form) return;
    const onSubmit = () => {
      for (const element of Array.from(form.elements)) {
        if ((element instanceof HTMLInputElement || element instanceof HTMLSelectElement) && element.name && !element.value) {
          element.disabled = true;
        }
      }
      // Re-enable straight after the browser has read the form, in case the page doesn't change.
      setTimeout(() => {
        for (const element of Array.from(form.elements)) {
          if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) element.disabled = false;
        }
      }, 0);
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, []);

  // Escape closes. On phones the page behind doesn't scroll while the sheet is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const isPhone = window.matchMedia("(max-width: 639px)").matches;
    const previous = document.body.style.overflow;
    if (isPhone) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex shrink-0 items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-[0.95rem] font-semibold text-ink transition ${
          open ? "border-brass/70" : "border-brass/30 hover:border-brass/60"
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 text-leaf" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3 5.5h14M5.5 10h9M8 14.5h4" />
        </svg>
        Filters
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf px-1.5 text-xs font-semibold text-white">
            {activeCount}
            <span className="sr-only"> on</span>
          </span>
        )}
      </button>

      {/* Dimmed page behind the sheet (phones only); tapping it closes the sheet */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-ink/40 transition-opacity sm:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <div
        id={panelId}
        role="region"
        aria-labelledby={titleId}
        className={`${open ? "" : "hidden"} fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-3xl border-t-2 border-brass/60 bg-white shadow-[0_-24px_50px_-20px_rgba(15,42,34,0.35)] sm:static sm:z-auto sm:order-last sm:mt-4 sm:max-h-none sm:w-full sm:rounded-2xl sm:border sm:border-line sm:shadow-none`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4 sm:hidden">
          <span aria-hidden="true" className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15" />
          <h2 id={titleId} className="font-display text-[1.5rem] leading-none text-ink">Filters</h2>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-granite hover:text-ink">
            Close
          </button>
        </div>

        <div className="grid gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-3 sm:p-7 lg:grid-cols-5">{children}</div>

        <div className="flex items-center gap-4 border-t border-line px-6 py-4 sm:px-7">
          <button
            type="submit"
            className="flex-1 rounded-full bg-leaf px-7 py-3 font-semibold text-white hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:flex-none"
          >
            Show schools
          </button>
          {activeCount > 0 && (
            <Link href={clearHref} className="py-2.5 text-granite underline hover:text-ink">
              Clear filters
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
