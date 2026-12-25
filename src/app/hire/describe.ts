import type { Metadata } from "next";
import { site } from "@/content/site";

// What search engines and link previews say about a page for employers. (The picture beside it is the page's own
// opengraph-image.tsx.)
export function describe({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, type: "website", url: path, siteName: site.name },
    twitter: { card: "summary_large_image", title, description },
  };
}
