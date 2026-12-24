import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicSupabase } from "@/lib/supabaseServer";
import {
  EXAM_RESULT_COLUMNS,
  PUBLIC_STATUSES,
  SCHOOL_COLUMNS,
  type ExamResult,
  type School,
  feeSummary,
  forPublic,
  isBasicListing,
  locationLine,
} from "@/lib/schools";
import SchoolProfileView from "@/components/site/SchoolProfileView";
import ContactSchoolPanel from "@/components/site/ContactSchoolPanel";
import TrackView from "@/components/site/TrackView";
import { sectionClass } from "@/lib/ui";
import SectionTitle from "@/components/site/SectionTitle";

export const revalidate = 60;

// A failed database read must not look like a missing school: a 404 tells Google to drop the page,
// while an error (500) tells it to try again later.
async function getSchool(slug: string) {
  const { data, error } = await publicSupabase()
    .from("schools")
    .select(SCHOOL_COLUMNS)
    .in("status", PUBLIC_STATUSES)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load school "${slug}": ${error.message}`);
  const school = (data as unknown as School | null) ?? null;
  return school ? forPublic(school) : null;
}

async function getResults(schoolId: string) {
  const { data } = await publicSupabase()
    .from("exam_results")
    .select(EXAM_RESULT_COLUMNS)
    .eq("school_id", schoolId)
    .order("sort_order")
    .order("year", { ascending: false });
  return (data as unknown as ExamResult[] | null) ?? [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const school = await getSchool(slug);
  if (!school) return { title: "School not found | SchoolSpot Zimbabwe" };
  const title = isBasicListing(school)
    ? `${school.name}: contacts and details | SchoolSpot Zimbabwe`
    : `${school.name}: fees and details | SchoolSpot Zimbabwe`;
  const description = isBasicListing(school)
    ? `${school.name}, ${locationLine(school)}. Contacts, levels and boarding, with links to the school. Compare it with other schools on SchoolSpot Zimbabwe.`
    : `${school.name}, ${locationLine(school)}. ${feeSummary(school)}. Compare it with other schools on SchoolSpot Zimbabwe.`;
  return {
    title,
    description,
    alternates: { canonical: `/schools/${slug}` },
    openGraph: {
      type: "website",
      siteName: "SchoolSpot Zimbabwe",
      title: `${school.name} | SchoolSpot Zimbabwe`,
      description,
      url: `/schools/${slug}`,
      locale: "en_GB",
      // Setting openGraph here replaces the site-wide one, so name the shared image again.
      images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "SchoolSpot Zimbabwe" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${school.name} | SchoolSpot Zimbabwe`,
      description,
      images: ["/opengraph-image.jpg"],
    },
  };
}

export default async function SchoolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const school = await getSchool(slug);
  if (!school) notFound();
  // Basic listings never show exam results: those come from the school.
  const results = isBasicListing(school) ? [] : await getResults(school.id);

  return (
    <SchoolProfileView school={school} results={results} basic={isBasicListing(school)} publicPage>
      <TrackView schoolId={school.id} />
      <section id="contact" aria-labelledby="contact-heading" className={sectionClass}>
        <div className="rounded-2xl bg-leaf-soft/60 p-6 sm:p-8">
          <SectionTitle
            id="contact-heading"
            title={`Contact ${school.name}`}
            lede="Ask the school directly about places, fees, boarding or open days."
          />
          <div className="mt-6">
            <ContactSchoolPanel
              schoolId={school.id}
              schoolName={school.name}
              email={school.email}
              phone={school.phone}
              website={school.website}
            />
          </div>
        </div>
      </section>
    </SchoolProfileView>
  );
}
