import { pageMetadata } from "@/lib/seo";

// The compare page runs in the browser, so its title and description live here.
export const metadata = pageMetadata({
  title: "Compare schools in Zimbabwe side by side | SchoolSpot",
  description: "Put up to three schools in Zimbabwe side by side: fees, location, levels, curriculum, and day or boarding.",
  path: "/compare",
});

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
