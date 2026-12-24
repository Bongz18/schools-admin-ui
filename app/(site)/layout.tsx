import Link from "next/link";
import Script from "next/script";
import CompareBar from "@/components/site/CompareBar";
import MobileMenu from "@/components/site/MobileMenu";

function Wordmark({ light = false, withMark = false }: { light?: boolean; withMark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 min-[400px]:gap-2.5">
      {withMark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/logo-mark.png" alt="" width={36} height={36} className="h-8 w-8 shrink-0 min-[400px]:h-9 min-[400px]:w-9" />
      )}
      <span className="inline-flex items-baseline gap-2">
        <span className={`font-display text-[1.45rem] leading-none tracking-tight min-[400px]:text-[1.65rem] ${light ? "text-white" : "text-ink"}`}>
          SchoolSpot
        </span>
        <span className={`text-[0.8rem] font-medium max-[359px]:hidden min-[400px]:text-sm ${light ? "text-white/60" : "text-brass"}`}>Zimbabwe</span>
      </span>
    </span>
  );
}

// Kept short for a clean header. The logo already goes home, the green "Search schools" button
// opens /schools (Find a school), and "How it works" is in the footer, so none of them takes a
// separate place in the bar.
const NAV = [
  { href: "/compare", label: "Compare" },
  { href: "/school-term", label: "School term" },
  { href: "/guides", label: "Guides" },
  { href: "/for-schools", label: "For schools" },
];

// SchoolSpot Zimbabwe's own Facebook page (footer link).
const FACEBOOK_URL = "https://www.facebook.com/SchoolSpotZW";
// SchoolSpot's WhatsApp Business number (+263 78 496 1108).
const WHATSAPP_URL = "https://wa.me/263784961108";

// The phone menu also offers Home first, as people expect it there.
const MOBILE_NAV = [{ href: "/", label: "Home" }, ...NAV];

// Public SchoolSpot Zimbabwe pages (the admin dashboard has its own layout).
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`flex min-h-screen flex-col overflow-x-clip bg-paper print:bg-white font-body text-[1.0625rem] text-ink antialiased`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 print:hidden border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 min-[400px]:px-5 sm:px-8">
          <Link href="/" aria-label="SchoolSpot Zimbabwe home" className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf">
            <Wordmark withMark />
          </Link>

          {/* Desktop and laptop */}
          <nav aria-label="Main" className="hidden items-center gap-1 text-[0.95rem] font-medium lg:flex">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-full px-3.5 py-2 text-ink/80 transition hover:bg-leaf-soft hover:text-ink">
                {item.label}
              </Link>
            ))}
            <Link
              href="/schools"
              className="ml-2 rounded-full bg-leaf px-4 py-2 font-semibold text-white transition hover:bg-leaf-dark"
            >
              Search schools
            </Link>
          </nav>

          {/* Phones and tablets */}
          <MobileMenu items={MOBILE_NAV} />
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="bg-leaf-dark text-white print:hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Wordmark light withMark />
            {/* Makes clear that contacting SchoolSpot is not contacting a school. */}
            <p className="mt-5 border-l-2 border-brass pl-4 font-display text-[1.25rem] leading-snug text-white">
              SchoolSpot is an independent guide to schools. We are not part of any school.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-white/80">
              Messages sent to SchoolSpot do not reach the schools. To ask about places or fees, use the contact
              details on each school&apos;s page, and always confirm with the school before you apply.
            </p>
            {/* SchoolSpot's own social page. The Facebook logo is shown unaltered in a single colour
                (white on the dark footer), in a gold-ringed roundel like the school pages' tiles. */}
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="SchoolSpot Zimbabwe on Facebook"
              className="group mt-6 inline-flex items-center gap-3 rounded-full text-[0.95rem] text-white/85 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-brass/60 transition group-hover:ring-brass">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">
                  <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
                </svg>
              </span>
              Follow us on Facebook
            </a>
            {/* SchoolSpot's WhatsApp Business number (wa.me opens a chat). WhatsApp logo unaltered, single colour. */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with SchoolSpot Zimbabwe on WhatsApp"
              className="group mt-3 flex w-fit items-center gap-3 rounded-full text-[0.95rem] text-white/85 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-brass/60 transition group-hover:ring-brass">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
              </span>
              WhatsApp us
            </a>
            {/* SchoolSpot's own email address, shown in full so parents can copy it. */}
            <a
              href="mailto:schoolspotzw@gmail.com"
              aria-label="Email SchoolSpot Zimbabwe at schoolspotzw@gmail.com"
              className="group mt-3 flex w-fit items-center gap-3 rounded-full text-[0.95rem] text-white/85 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ring-brass/60 transition group-hover:ring-brass">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="M4.5 7l7.5 6 7.5-6" />
                </svg>
              </span>
              <span>
                <span className="block text-[0.8rem] text-white/55">Email SchoolSpot</span>
                <span className="break-all">schoolspotzw@gmail.com</span>
              </span>
            </a>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white/50">For parents</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li><Link href="/schools" className="text-white/85 hover:text-white">Find a school</Link></li>
              <li><Link href="/compare" className="text-white/85 hover:text-white">Compare schools</Link></li>
              <li><Link href="/how-it-works" className="text-white/85 hover:text-white">How it works</Link></li>
              <li><Link href="/school-term" className="text-white/85 hover:text-white">School term</Link></li>
              <li><Link href="/guides" className="text-white/85 hover:text-white">Guides for parents</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white/50">For schools</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li><Link href="/for-schools" className="text-white/85 hover:text-white">List your school free</Link></li>
              <li><Link href="/login" className="text-white/85 hover:text-white">Staff sign in</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>© {new Date().getFullYear()} SchoolSpot Zimbabwe. An independent school directory, not run by any school.</p>
            <nav aria-label="Legal" className="flex gap-5">
              <Link href="/privacy" className="text-white/70 hover:text-white">Privacy Policy</Link>
              <Link href="/terms" className="text-white/70 hover:text-white">Terms of Use</Link>
            </nav>
          </div>
        </div>
      </footer>

      <CompareBar />

      {/* Vercel Web Analytics (anonymous page-view counts, no cookies). Public pages only, so admin
          visits are not counted. Private /preview/<token> links are dropped before sending, so the
          secret tokens never reach the analytics data. */}
      <Script id="vercel-analytics-init" strategy="afterInteractive">
        {`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va("beforeSend", function (event) { return event.url.indexOf("/preview/") === -1 ? event : null; });`}
      </Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
    </div>
  );
}
