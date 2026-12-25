// The pages for employers: /hire, and one for each role at /hire/<id>, to send along with an application.
//
// Who leads the role, their photo, their certificates, the names of what they take on and the work itself come from
// site.ts, library.ts and projects.ts, so nothing about them is written twice. What's here is which of it matters for the job.
//
// Adding a role:
//   1. Copy one below and give it an `id` (its address: /hire/<id>), a `name` (as it stands in a job post) and `ask`, the
//      headline's question in its two lines. The answer ("Meet Sven.") writes itself.
//   2. `who` is the founder who leads it. The `intro` is two short sentences about them, for this job (three lines on a
//      phone, so the way to the work below it is still on the first screen). `search` is what Google and a shared link say
//      under the title: one or two sentences, about 150 characters. `service` is the id of the service in site.ts the job
//      belongs to: it's picked for them in the brief when they send us their job post. Leave it out if that service's short
//      name doesn't say the job (a designer's would be told they picked "Video").
//   3. `does`: what they take on, in the order an employer looks for it. Six to eight, each by the first words of an item
//      under `services`, or of something they lead under `founders`, both in site.ts. One that isn't there is left out.
//      `also` comes before those, in full: what the pieces below show and the services don't name.
//   4. Its proof: `pieces` (ids from library.ts, the strongest first; `glimpse` are the three or four seen on /hire), or
//      `stories` (slugs from projects.ts) for a role that's judged by its numbers. The title, `see` (the link to them on the
//      first screen) and `search` count them, so change those when you add or remove one. A role we have no example for
//      belongs on /hire in words, like `asWell`.
//   5. The card people see when the link is shared makes itself, with the founder's picture from src/app/og-hire/.

import { piecesFrom } from "./library";
import { projects } from "./projects";
import { founders, services } from "./site";

export type Founder = (typeof founders)[number];

type Entry = {
  id: string;
  name: string;
  ask: [string, string];
  who: string;
  service?: string;
  intro: string;
  search: string;
  certified?: string; // the words above the certificates, when those are about something else than the job
  also?: string[];
  does: string[];
  proof: { title: [string, string]; see: string; intro: string } & ({ pieces: string[]; glimpse: string[]; more: { label: string; href: string } } | { stories: string[] });
};

const list: Entry[] = [
  {
    id: "social-media-manager",
    name: "Social media manager",
    ask: ["Hiring a social", "media manager?"],
    who: "Mj",
    service: "social",
    intro: "Mj runs accounts day to day: the plan, the captions, the posting and the replies. She makes sure every post fits the brand and the business.",
    search: "Mj runs accounts day to day. See two Instagram pages we posted to every day, with numbers you can check, and what you can hand to her. Fully remote.",
    does: [
      "Social media strategy",
      "Content calendar",
      "Caption writing",
      "Scheduling",
      "Community management",
      "Profile optimization",
      "Monthly performance",
      "Content direction",
    ],
    proof: {
      title: ["Two pages,", "posted to every day."],
      see: "See the two pages",
      intro: "Both are on Instagram, so you can check the numbers.",
      stories: ["business-resilience-mindset", "the-ai-edge-daily"],
    },
  },
  {
    id: "video-editor",
    name: "Video editor",
    ask: ["Hiring a", "video editor?"],
    who: "Sven",
    service: "content",
    intro: "Sven leads the creative work at Leiluna Studio. He’s certified in DaVinci Resolve 20, and uses AI to get to a first draft faster.",
    search: "Play seven edits, from talking heads to product films, and see what you can hand to Sven and what he’s certified in. Fully remote.",
    does: ["Short-form", "Long-form", "Podcast", "Subtitles", "Hook", "Thumbnails", "AI video", "Creative quality"],
    proof: {
      title: ["Seven edits,", "seven kinds of video."],
      see: "See the seven edits",
      intro: "Press any of them for the whole film. The first plays the raw recording next to our edit.",
      pieces: ["masterclass-reel", "promotion-reel", "ramen-ad", "sephora-haul", "kabogera-perfect-series", "lot-to-home", "bk-beauty-week"],
      glimpse: ["ramen-ad", "promotion-reel", "kabogera-perfect-series", "lot-to-home"],
      more: { label: "See the whole Library", href: "/#library" },
    },
  },
  {
    id: "graphic-designer",
    name: "Graphic designer",
    ask: ["Hiring a graphic", "designer?"],
    who: "Sven",
    intro: "Sven leads the design work at Leiluna Studio, from logos and packaging to menus. AI speeds up the first drafts, and he makes the final call.",
    search: "See eight pieces, from brand identities and packaging to a menu, and what you can hand to Sven. Fully remote.",
    also: ["Logos, branding & packaging", "Posters & menus"],
    certified: "Also certified in",
    does: ["Social graphics", "Thumbnails", "Creative concept", "Branded content", "AI graphics", "Creative quality"],
    proof: {
      title: ["Eight pieces,", "from a logo to a menu."],
      see: "See the eight pieces",
      intro: "Press any of them to see it whole.",
      pieces: [
        "brew-and-bean-identity",
        "whisk-crumb-opening",
        "wellness-infographic",
        "thumbnail-1-vs-10000",
        "street-food-menu",
        "zest-identity",
        "resilience-phoenix",
        "kabogera-new-look",
      ],
      glimpse: ["brew-and-bean-identity", "whisk-crumb-opening", "zest-identity"],
      more: { label: "All graphics", href: "/?format=graphics#library" },
    },
  },
];

// The first screen of /hire, where both of you stand.
export const overview = {
  ask: ["Hiring?"],
  answer: ["Meet Mj", "and Sven."],
  intro: "We’re Leiluna Studio: Mj leads social media and client strategy, and Sven leads creative, AI and operations. We work fully remotely with brands worldwide.",
  search: "Two people for four roles: social media manager, video editor, graphic designer and AI automation specialist. See the work and who does what, then send us the job post.",
};

// The last headline of these pages, over the button for the job post, in two lines of up to eleven letters: it's set as
// large as the screen allows. (Everywhere else it's "Let's build your brand.")
export const jobHeadline = ["Sound like", "a fit?"];

const starting = (all: string[], words: string) => all.find((item) => item.startsWith(words));
// What the brief calls a service, to have it picked there.
const needFor = (id?: string) => services.find((s) => s.id === id)?.title;

// Each role with everything its page shows, looked up where it's kept.
export const roles = list.flatMap(({ who, service, also = [], does, proof, ...role }) => {
  const founder = founders.find((f) => f.name === who);
  if (!founder) return [];
  const items = [...services.flatMap((s) => s.items), ...founder.leads];
  return [
    {
      ...role,
      founder,
      need: needFor(service),
      does: [...also, ...does.flatMap((words) => starting(items, words) ?? [])],
      proof: { title: proof.title, see: proof.see, intro: proof.intro },
      more: "more" in proof ? proof.more : undefined,
      pieces: "pieces" in proof ? piecesFrom(proof.pieces) : [],
      glimpse: "glimpse" in proof ? piecesFrom(proof.glimpse) : [],
      stories: "stories" in proof ? proof.stories.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []) : [],
    },
  ];
});
export type Role = (typeof roles)[number];

// The role we take on as well but have no piece to show for, told in words on /hire. It leads to the brief, not to a page.
export const asWell = {
  name: "AI automation",
  founder: founders.find((f) => f.name === "Sven") ?? founders[0],
  need: needFor("automation"),
  steps: ["New leads", "Client onboarding", "Follow-up emails", "Reports"],
  text: "We connect your tools with Make, Zapier and n8n, so these run on their own.",
};

// The answer to a role's question, in the headline's pink: "Meet Sven."
export const answerOf = (r: Role) => [`Meet ${r.founder.name}.`];
// "Hiring a video editor? Meet Sven", for the browser's tab and a shared link.
export const nameOf = ({ ask, answer }: { ask: string[]; answer: string[] }) => [...ask, ...answer].join(" ").replace(/\.$/, "");

export const getRole = (id: string) => roles.find((r) => r.id === id);
export const hrefOf = (r: Role) => `/hire/${r.id}`;

// Each founder in half a sentence, for the line about the other one: "Mj is the other half of the studio, and …"
export const halves: Record<string, string> = {
  Mj: "leads social media and client strategy",
  Sven: "leads creative, AI and operations",
};

// "Co-founder · AI Creative & Operations Lead", in its two parts.
export const titleOf = (f: Founder) => f.role.split(" · ");
