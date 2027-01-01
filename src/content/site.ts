// Everything written on the site lives here. Edit freely — the design reads from this file.
// Text marked [PLACEHOLDER] is sample content to replace with your own.

export const site = {
  name: "Leiluna Studio",
  short: "Leiluna",
  url: "https://leilunastudio.com",
  email: "leilunastudio@gmail.com",
  available: true,
  // How fast you reply to a brief. Used in the FAQ, the contact section and the brief itself.
  replyTime: "one business day",
  // The free 30-minute intro call (Calendly). Every "Book a call" link on the site opens this, in a new tab.
  callUrl: "https://calendly.com/leilunastudio/30min",
  // The lowest monthly plan, shown in the hero, under "A month with us" and in the FAQ. Change it here and all
  // three follow; the budget choices in the brief (`brief.budgets`, below) are separate.
  plansFrom: "$750/month",
  // Bump this when the content changes; it's the "last modified" date search engines see in the sitemap.
  updated: "2026-12-24",
  headline: ["Your story.", "Our creative", "orbit."], // the slogan, on the loading screen and in the footer
  // The first screen says plainly what the studio does: "Social media that / people stop for."
  hero: {
    // The headline opens with one of these and changes to the next every few seconds. Keep "Social media" first: it's what
    // search engines read.
    rotating: ["Social media", "Reels", "Content", "Campaigns", "Ads"],
    // Then the rest of the first line, the second line, and the words that end it in pink italics.
    title: ["that", "people", "stop for."],
    intro:
      "We plan, edit and post content for brands on Instagram, TikTok and YouTube, with strategy, design and AI workflows under one roof.",
  },
  description:
    "Leiluna Studio plans, edits and posts social media for brands: content strategy, video editing, graphics and AI workflows, by two founders you work with directly.",
  socials: [
    // Add the studio's profile URLs (e.g. https://instagram.com/leilunastudio); bare domains stay hidden.
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "TikTok", href: "https://tiktok.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "Facebook", href: "https://facebook.com/" },
  ],
};

// From the Leiluna Studio service sheet. The brief offers these titles as choices. Edit the words freely. Each service is
// shown with a planet and examples of its own, so adding one, or changing an `id`, also needs a line in
// src/components/orbits/examples.ts.
export const services = [
  {
    id: "social",
    title: "Social media management",
    short: "Social",
    blurb: "We run your accounts for you: the monthly plan, the captions, the posting, and the replies to comments and messages.",
    items: [
      "Social media strategy",
      "Account management",
      "Content calendar planning",
      "Scheduling & publishing",
      "Caption writing & copywriting",
      "Hashtag research",
      "Profile optimization",
      "Community management",
      "Monthly performance reports",
    ],
  },
  {
    id: "content",
    title: "Video editing and graphics",
    short: "Video",
    blurb: "Reels, TikToks and Shorts, long videos, podcast clips, thumbnails, carousels and graphics, with captions and a strong first second.",
    items: [
      "Short-form editing (Reels, TikTok, Shorts)",
      "Long-form video editing",
      "Podcast repurposing",
      "Social graphics & carousels",
      "Thumbnails & covers",
      "Hook & headline development",
      "Creative concept development",
      "Branded content",
      "Subtitles & captioning",
    ],
  },
  {
    id: "ai",
    title: "AI images, video and voice",
    short: "AI content",
    blurb: "Images, video, voiceovers and scripts made with AI. A person makes the final cut every time.",
    items: [
      "AI-assisted writing & captions",
      "AI content ideation",
      "AI graphics & visual generation",
      "AI video generation",
      "AI voiceovers & narration",
      "AI scriptwriting",
      "AI-assisted research & trends",
      "Content personalization",
    ],
  },
  {
    id: "automation",
    title: "AI automation",
    short: "Automation",
    blurb: "We connect your tools with Make, Zapier and n8n, so new leads, client onboarding, follow-up emails and reports run on their own.",
    items: [
      "Social media workflow automation",
      "Automated content scheduling",
      "Client onboarding automation",
      "Email & follow-up sequences",
      "AI chatbots & support",
      "Lead capture & qualification",
      "Automated reporting",
      "CRM workflows",
      "Make, Zapier & n8n integrations",
    ],
  },
  {
    id: "strategy",
    title: "Content strategy",
    short: "Strategy",
    blurb: "We look at your audience and your competitors, pick the themes worth posting about, and plan each month around them.",
    items: [
      "Content pillar development",
      "Audience research",
      "Competitor analysis",
      "Platform-specific strategy",
      "Monthly content planning",
      "Trend research",
      "Organic growth strategy",
      "Campaign planning",
      "Performance analysis",
    ],
  },
];

// Choices in the "Start a project" brief. Budget ranges are a starting point: change them to match your pricing.
export const brief = {
  // Sits with the services under "What can we help with?", for someone filling a job rather than starting a project.
  role: "Hiring for a role",
  timelines: ["As soon as possible", "Within a month", "1–3 months", "Just exploring"],
  budgets: ["$750–1,500/mo", "$1,500–3,000/mo", "$3,000+/mo", "One-off project", "Not sure yet"],
};

// Taken from the two Instagram pages behind the case studies.
// `proof` lists the case studies (their `slug` in projects.ts) a number comes from. In the hero each number links
// there, and with a mouse shows the client's own page as a preview: one slug opens that case study, several open
// the Work section. Leave `proof` out for a number with no case study behind it; it then shows as plain text.
export const stats: { value: number; suffix: string; label: string; short: string; proof?: string[] }[] = [
  { value: 29, suffix: "M+", label: "views on our clients’ six pinned reels", short: "views on pinned reels", proof: ["business-resilience-mindset", "the-ai-edge-daily"] },
  { value: 680, suffix: "×", label: "the top reel’s views vs. the page’s followers", short: "more views than followers", proof: ["the-ai-edge-daily"] },
  { value: 306, suffix: "K", label: "followers on a page we managed", short: "followers on one page", proof: ["business-resilience-mindset"] },
];

// Clients, for "Trusted by". Add one with { name }, newest first: the name is then set as a signature. To show a logo beside
// it, put a one-color version, white on a see-through background, in /public/clients/marks/ and name it in `mark`. `logo`
// is their square profile picture in full color (/public/clients/), for the small round pictures elsewhere on the site.
// A person without a logo can have a `photo` instead: a square portrait in black and white, 240px, shown in a ring.
// `short` is an optional shorter name for tight spots.
// Each name leads to their story, or to a piece made for them (recent.ts); `piece` names one from library.ts instead.
export const clients: { name: string; short?: string; logo?: string; mark?: string; photo?: string; piece?: string }[] = [
  { name: "Kabogera Beauty", logo: "/clients/kabogera-beauty.webp", mark: "/clients/marks/kabogera-beauty.webp" },
  { name: "MD Raymundo Consulting Services", short: "MD Raymundo", logo: "/clients/md-raymundo.webp", mark: "/clients/marks/md-raymundo.webp" },
  { name: "Business Resilience Mindset", logo: "/clients/business-resilience-mindset-v2.webp", mark: "/clients/marks/business-resilience-mindset-v2.webp" },
  { name: "The AI Edge Daily", logo: "/clients/the-ai-edge-daily.webp", mark: "/clients/marks/the-ai-edge-daily.webp" },
  // (the photo is a frame of the vlog we edited, from the goodbye at the end)
  { name: "Kellsie Bain", photo: "/clients/kellsie-bain.webp", piece: "bk-beauty-week" },
];

// Questions people ask before booking. Answers only use what the studio already states on this site.
// An answer that names “Hiring for a role” or “Start a project”, in these quotes, gets a button that opens the brief
// (Faq.tsx). `link` adds a link after the answer: to a page or section of this site, or the booking page.
export const faqs: { q: string; a: string; link?: { label: string; href: string } }[] = [
  {
    q: "How much does it cost?",
    a: `Plans start at ${site.plansFrom}. One-off projects are welcome too: choose “One-off project” in the brief. Every brand needs something different, so we work out the price with you on a free 30-minute call.`,
    link: { label: "Book a call", href: site.callUrl },
  },
  {
    q: "How does a project start?",
    a: `Send a short brief through “Start a project”. We reply within ${site.replyTime}, then set up a call and look through your channels. After that we agree on the themes you’ll post about and a calendar, before anything gets made.`,
  },
  {
    q: "What do you need from us to start?",
    a: "Access to the accounts we’ll manage, your brand assets (logo, fonts, colors, any past content) and time for a first call. If you don’t have all of it yet, that’s fine: building it is part of the work.",
  },
  {
    q: "Can we hire you for a role?",
    a: `Yes. Mj leads social media and client strategy, and Sven leads creative, AI and operations. Choose “${brief.role}” in the brief and add the link to your job post: we reply within ${site.replyTime}.`,
    link: { label: "Meet Mj and Sven", href: "/hire" },
  },
  {
    q: "Will AI make my content look generic?",
    a: "No. AI speeds up ideas, drafts and visuals, but people make every call and every final cut.",
  },
  {
    q: "Which platforms do you work on?",
    a: "Instagram, TikTok, YouTube and Facebook. We edit short-form for Reels, TikTok and Shorts, cut long-form videos and repurpose podcasts into clips, carousels and thumbnails.",
  },
  {
    q: "Do you work with brands in other countries?",
    a: "Yes. We work fully remotely with brands worldwide.",
  },
  {
    q: "Can I see more of your work?",
    a: "Open a client story under Selected work for the full results, or browse the Library for single reels, edits and graphics by industry.",
  },
  {
    q: "What exactly do you do?",
    a: "Five things, together or on their own: social media management, video editing and graphics, AI images, video and voice, AI automation, and content strategy.",
  },
];

// The five phases of a project, drawn as phases of the moon.
export const process = [
  {
    title: "Discover",
    text: "A discovery call, an audit of your channels and a look at what competitors miss.",
    output: "Channel audit and kickoff notes",
  },
  {
    title: "Plan",
    text: "Content pillars, formats and a calendar. Every post gets a purpose before it gets made.",
    output: "Content pillars and a monthly calendar",
  },
  {
    title: "Create",
    text: "We edit, design and write, with AI speeding up the drafts and people making the calls.",
    output: "Reels, graphics and captions, ready to post",
  },
  {
    title: "Launch",
    text: "We schedule and publish every post, and answer the comments and messages.",
    output: "Scheduled posts and community replies",
  },
  {
    title: "Grow",
    text: "A monthly report on what worked, and more of that next month.",
    output: "A monthly performance report",
  },
];

// Client quotes. The section only appears once there is at least one; add them as they come in.
// Example:
//   { quote: "They turned our page around in two months.", name: "Alex Rivera", role: "Founder, Whisk & Crumb" }
export const testimonials: { quote: string; name: string; role: string }[] = [];

// The two of you. The words, the certificates and the photos can be changed here. (The section is laid out for two people:
// how close each photo is brought is set by `crops` in src/components/Founders.tsx.)
export const founders = [
  {
    name: "Mj",
    fullName: "Marian Jurielle D. Raymundo",
    role: "Co-founder · Social Media & Client Strategy Lead",
    bio: "Mj looks after every client. She asks what you want from social media, turns it into a content plan, and runs your accounts day to day. It’s her job to make sure every project fits your brand and your business goals.",
    leads: [
      "Social media management",
      "Content strategy & planning",
      "Content direction",
      "Client relations & onboarding",
      "Business development & finance",
    ],
    photo: "/team/juri-hq-v2.webp" as string | null,
    // Where the face is in the photo, for the small round avatar in the hero and contact section: x and y from 0
    // (left / top) to 1 (right / bottom), and how far to zoom in. Adjust these when the photo changes.
    face: { x: 0.4, y: 0.21, zoom: 2 },
    // Only the ones that matter for the studio's work.
    certifications: [
      { name: "Social Media Marketing", issuer: "HubSpot Academy", logo: "/certs/hubspot.webp" },
      { name: "Social Media Manager Playbook", issuer: "GoHighLevel Experts", logo: "/certs/gohighlevel.webp" },
      { name: "Fundamentals of Marketing", issuer: "University of the Philippines Open University", logo: "/certs/up-open-university.webp" },
      { name: "Business Concepts, Ideation and the Business Plan", issuer: "University of the Philippines Open University", logo: "/certs/up-open-university.webp" },
    ] as { name: string; issuer: string; logo?: string; logoLight?: string }[],
  },
  {
    name: "Sven",
    fullName: "Sven M. Laureno",
    role: "Co-founder · AI Creative & Operations Lead",
    bio: "Sven leads the creative work. He uses AI to turn ideas into finished pieces, keeps trying new tools and workflows, and runs the systems that keep every project organized and the quality high.",
    leads: [
      "AI-powered creative production",
      "AI tools & workflow development",
      "Project setup & coordination",
      "Creative quality control",
      "SOPs, systems & operations",
    ],
    photo: "/team/sven.webp" as string | null,
    face: { x: 0.47, y: 0.21, zoom: 2.1 },
    // Only the ones that matter for the studio's work. `logoLight` is the issuer's mark for a light background, when its
    // usual mark is white (the founders section shows every logo on a white tile).
    certifications: [
      { name: "Certified User: The Editor’s Guide to DaVinci Resolve 20", issuer: "Blackmagic Design", logo: "/certs/blackmagic.webp", logoLight: "/certs/blackmagic-ink.webp" },
      { name: "Google Ads Apps Certification", issuer: "Google", logo: "/certs/google.webp" },
      { name: "Social Media Marketing Crash Course", issuer: "Semrush", logo: "/certs/semrush.webp" },
      { name: "The Beginner’s Guide to DaVinci Resolve 20", issuer: "Blackmagic Design", logo: "/certs/blackmagic.webp", logoLight: "/certs/blackmagic-ink.webp" },
    ] as { name: string; issuer: string; logo?: string; logoLight?: string }[],
  },
];

// Only socials that point at a real profile (not a bare domain) are shown or shared with search engines.
export const profileLinks = site.socials.filter((s) => {
  try {
    return new URL(s.href).pathname.length > 1;
  } catch {
    return false;
  }
});
