import Link from "next/link";
import { sectionClass } from "@/lib/ui";
import SectionTitle from "@/components/site/SectionTitle";

const WHATSAPP_URL = "https://wa.me/263784961108";

// Shown on a basic listing in place of the fees tables: fees only appear once the school confirms them.
export function BasicListingFees({ schoolName }: { schoolName: string }) {
  return (
    <section aria-labelledby="fees" className={sectionClass}>
      <SectionTitle
        id="fees"
        title="Fees per term"
        lede="Shown once the school has confirmed its current fees with us."
      />
      <p className="mt-4 max-w-2xl text-ink/80">
        We don&apos;t show fees for {schoolName} yet. Please ask the school for its current fees, using the contact
        details on this page.
      </p>
    </section>
  );
}

// A short note for the school itself: how to turn this basic listing into a full, verified profile.
export function ClaimListingPanel({ schoolName }: { schoolName: string }) {
  return (
    <section aria-labelledby="claim" className={sectionClass}>
      <div className="relative overflow-hidden rounded-2xl border border-brass/40 bg-brass-soft p-6 sm:p-8">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-brass" />
        <h2 id="claim" className="font-display text-[1.6rem] leading-tight text-ink sm:text-[1.85rem]">
          Are you from {schoolName}?
        </h2>
        <p className="mt-3 max-w-2xl text-ink/80">
          This is a basic listing from public information. Confirm your details and we&apos;ll add your fees, exam
          results, notices and the verified seal. You check a private preview first, and it&apos;s free.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            href="/for-schools"
            className="rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-brass/60 hover:bg-leaf-dark"
          >
            Get your profile verified
          </Link>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
          >
            WhatsApp us: +263 78 496 1108
          </a>
          <a
            href={`mailto:schoolspotzw@gmail.com?subject=${encodeURIComponent(`${schoolName}: verify our SchoolSpot listing`)}`}
            className="text-sm font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
          >
            Email us
          </a>
        </div>
        <p className="mt-4 text-sm text-granite">Something wrong, or would you rather not be listed? Tell us and we&apos;ll fix or remove it.</p>
      </div>
    </section>
  );
}
