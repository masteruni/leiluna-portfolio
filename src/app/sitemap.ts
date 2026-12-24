import type { MetadataRoute } from "next";
import { pieces } from "@/content/library";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

// The homepage, the case studies and every piece in the Library, except our sample edits: those are for brands we don't work
// for, so search engines aren't sent to them. (Shortlists, /picks, are private to whoever gets the link.)
export default function sitemap(): MetadataRoute.Sitemap {
  // A fixed date from the content (not the build clock), so prerendering stays deterministic.
  const lastModified = new Date(site.updated);
  return [
    { url: site.url, lastModified, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}`, lastModified, changeFrequency: "yearly" as const, priority: 0.8 })),
    ...pieces.filter((p) => !p.sample).map((p) => ({ url: `${site.url}/library/${p.id}`, lastModified, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
