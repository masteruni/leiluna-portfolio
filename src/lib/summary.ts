import { projects } from "@/content/projects";
import { brands } from "@/content/recent";
import { founders, services, site } from "@/content/site";

// The studio on half a page, as plain text: for a visitor who has to show it to whoever signs off. Everything in it comes
// from the content files, so it changes with the site. Only clients whose results are published are in it.
export function teamSummary() {
  const results = projects.flatMap((p) => {
    if (!p.metrics?.length) return [];
    const page = brands.find((b) => b.name === p.client)?.url;
    // (a "680×" needs the drawing on its own page; in words, the title says the same)
    const figures = p.metrics.filter((m) => !m.value.endsWith("×")).map((m) => `${m.value} ${m.label.charAt(0).toLowerCase()}${m.label.slice(1)}`);
    return [
      `- ${p.client}: ${p.title}`,
      ...(figures.length ? [`  ${figures.join(", ")}`] : []),
      `  The story: ${site.url}/work/${p.slug}`,
      ...(page ? [`  Their page: ${page}`] : []),
    ];
  });
  return [
    `${site.name}, ${site.url}`,
    site.description,
    ``,
    `WHAT THEY DO`,
    ...services.map((s) => `- ${s.title}`),
    ``,
    ...(results.length ? [`RESULTS`, ...results, ``] : []),
    `More work: ${site.url}/#library`,
    ``,
    `WHO YOU WORK WITH`,
    ...founders.map((f) => `- ${f.name} (${f.fullName}), ${f.role.split(" · ").at(-1)}`),
    ``,
    `PRICE`,
    `Plans start at ${site.plansFrom}. One-off projects are welcome too.`,
    ``,
    `GET IN TOUCH`,
    `A free 30-minute call: ${site.callUrl}`,
    `Email: ${site.email} (they reply within ${site.replyTime})`,
  ].join("\n");
}
