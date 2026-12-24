"use client";

import Link from "next/link";

// Shown when a public page can't load, for example if the database is briefly unavailable.
export default function SiteError() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 sm:px-8">
      <h1 className="font-display text-[2.6rem] leading-tight tracking-tight text-ink">This page didn&apos;t load</h1>
      <p className="mt-4 text-lg text-granite">
        Something went wrong on our side. Please try again in a minute.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-leaf px-7 py-3 font-semibold text-white hover:bg-leaf/90"
        >
          Try again
        </button>
        <Link href="/schools" className="font-semibold text-leaf underline underline-offset-4">
          Browse all schools
        </Link>
      </div>
    </div>
  );
}
