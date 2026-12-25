import type { Metadata } from "next";

// Title, description, main address and link preview for a page, kept in step with each other.
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "SchoolSpot Zimbabwe",
      title,
      description,
      url: path,
      locale: "en_GB",
      // Setting openGraph on a page replaces the site-wide one, so name the shared image again.
      images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "SchoolSpot Zimbabwe" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.jpg"] },
  };
}
