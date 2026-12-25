import { titleOf, type Founder } from "@/content/hire";
import { site } from "@/content/site";

// Structured data: tells search engines who the page is about, and only what stands on it. The studio itself is described
// in the root layout, under the @id used here.
export function ProfileData({ title, path, people }: { title: string; path: string; people: Founder[] }) {
  const persons = people.map((f) => ({
    "@type": "Person",
    name: f.fullName,
    alternateName: f.name,
    jobTitle: titleOf(f).join(", "),
    ...(f.photo ? { image: `${site.url}${f.photo}` } : {}),
    worksFor: { "@id": `${site.url}/#studio` },
    hasCredential: f.certifications.map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.name,
      credentialCategory: "certificate",
      recognizedBy: { "@type": "Organization", name: c.issuer },
    })),
  }));
  const page = { "@context": "https://schema.org", url: `${site.url}${path}`, name: title };
  const data = persons.length > 1 ? { ...page, "@type": "AboutPage", about: persons } : { ...page, "@type": "ProfilePage", mainEntity: persons[0] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
