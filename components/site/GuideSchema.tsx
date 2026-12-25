import JsonLd from "@/components/site/JsonLd";
import { GUIDES } from "@/lib/guides";
import { breadcrumbSchema, guideSchema } from "@/lib/schema";

// Structured data for a guide, taken from its entry in lib/guides.ts.
export default function GuideSchema({ slug }: { slug: string }) {
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return null;
  return (
    <>
      <JsonLd data={guideSchema(guide)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", href: "/" },
          { name: "Guides", href: "/guides" },
          { name: guide.title, href: `/guides/${slug}` },
        ])}
      />
    </>
  );
}
