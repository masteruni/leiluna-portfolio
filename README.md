# Leiluna Studio

**Your story. Our creative orbit.**
Website for Leiluna Studio: social media management, content creation and AI workflows.
Built with Next.js, Tailwind CSS, Motion and Lenis, and deployed on Vercel at [leilunastudio.com](https://leilunastudio.com).

## Edit the content (no design knowledge needed)

| What | Where |
| --- | --- |
| Email, headline, services, stats, the price plans start from, process, founders, questions, testimonials, reply time, `updated` date | `src/content/site.ts` |
| Case studies (one per client: a story on the homepage and a page of its own) | `src/content/projects.ts` (pictures go in `public/work/<slug>/`) |
| Recent work: the newest pieces made for clients | `src/content/recent.ts` (files go in `public/recent/`) |
| The Library: single reels, videos and graphics by format, kind of work and industry | `src/content/library.ts` (files go in `public/library/`) |
| The pages for employers (`/hire` and one per role): who leads the role, what they take on, which work is shown | `src/content/hire.ts` (how to add a role is at the top of the file) |
| The sample month: which days get a reel or a post, and which Library pieces fill each kind of brand's month | `src/content/month.ts` |
| Which piece shows in the round window of each service | `src/components/orbits/examples.ts` |
| Clients in "Trusted by" and in the lines that show their logos | `clients` in `src/content/site.ts` (one-colour marks go in `public/clients/marks/`, profile pictures in `public/clients/`) |
| Founder photos | `photo` on each founder in `site.ts` (files go in `public/team/`) |
| Section names and their moons | `src/lib/sections.ts` |
| Brand colors | the `:root` block at the top of `src/app/globals.css` |
| Logo files | `public/brand/` (mark, wordmark, full logo) |

Each file starts with a short guide to adding something to it. A piece with a mistake in it can be kept off the site without deleting it: give it `hold: "why"` in `library.ts`.

## Links worth sending

- **With an application:** `/hire` (both of you), or the page for the role: `/hire/social-media-manager`, `/hire/video-editor`, `/hire/graphic-designer`. Each one also saves as a clean PDF. The role pages open with a call and the work, because whoever gets one has already written their job post; `/hire` asks for the job post.
- **A shortlist:** open pieces in the Library, press the moon to save them, then "Your picks" and "Share this list". The link (`/picks?p=...`) opens a page with only those pieces: handy when answering a job post.
- **A part of the Library:** choose a kind of work or an industry and copy the address, e.g. `leilunastudio.com/?kind=talking-heads&industry=coaching-education#library`.
- **One piece:** every piece has its own page, `/library/<id>`.
- **A client story:** `/work/<slug>`. It also prints as one or two clean pages.

Every one of these shows its own picture when it's pasted into a chat or a post.

## The experience, section by section

1. **Intro:** an eclipse. The dark disc slides over the moon while the page loads, holds for a moment as a ring of light, and the ring opens onto the page (once a fortnight, on the homepage only; any key, tap or scroll skips it, and `/?intro` plays it again).
2. **Hero:** a wall of our own reel covers riding slow arcs over a pink horizon, behind the headline (`src/components/HeroWall.tsx`). It holds still on touch screens.
3. **Trusted by:** the brands we've worked with, over two rows drifting in opposite directions. Each name leads to what we made for them.
4. **Recent work:** the newest client films, as a row to swipe. A whole film with its title and client fits on the first screen.
5. **Selected work:** the case studies as Instagram stories (`src/components/SelectedWork.tsx`). A circle for every client, and their work in a tall card that plays by itself and can be tapped, swiped, held and paused. The slides come from the project's own content (`src/components/stories/slides.ts`): the client's page, their number over their artwork or drawn to scale, our films and pictures, and the list of their best reels.
6. **Founders:** Mj and Sven side by side, each in front of the moon, with tabs.
7. **A month with us:** a sample content calendar on paper, for all kinds of brands or for one kind. Pick a day to see its production sheet.
8. **Services ("five orbits"):** a pinned orbital system around a round window onto a real piece of the service in view, each service ending in "Ask about this". On phones, rows that open.
9. **The Library:** a wall of our best, then reels, videos and graphics on labelled shelves, filterable by format, kind of work and industry. Videos play silently when visible, and pressing one opens a full-screen viewer with sound. Pieces can be saved and sent along with the brief.
10. **How we work:** the five phases as five real phases of the moon, ending in "Start a project" and the call link.
11. **Testimonials:** large serif quotes; appears automatically once `testimonials` in `site.ts` has an entry.
12. **Questions:** on paper, the headline staying beside the list on wide screens.
13. **Contact:** the paper ends in a curve (`src/components/Dusk.tsx`) and a pink moon rises behind the call to action (`src/components/MoonRise.tsx`).

The still moons and the five service worlds are drawn by a script, `src/assets/moons/draw.py` (Python with NumPy and Pillow; it takes a few minutes). Run it again only to change how they look.

Motion respects the "reduce motion" accessibility setting and the site's own "Pause motion" switch (in the header, on phones in the menu), and effects that follow the pointer appear only on devices with a mouse.

Also built in: a scroll-progress line and a small moon marking the current section in the header, smooth in-page anchor scrolling, dialogs that keep the keyboard inside and close with Back (menu, viewer, free audit), a project brief that keeps its draft, Share buttons and previous/next links on case studies, case studies that print as one or two clean pages, on-brand 404 and error pages, a web-app manifest, and long-lived CDN caching for videos and images.

## Components from shadcn and Aceternity UI

`components.json` lets the shadcn CLI add components from the shadcn and [Aceternity UI](https://ui.aceternity.com) registries:

```bash
npx shadcn@latest add @aceternity/<component>
```

They land in `src/components/ui/` (lower-case file names, next to the site's own pieces) and are then restyled with the brand colours in `globals.css`. Don't run `shadcn init`: it would overwrite the palette. In use so far:

- `lens.tsx`: a magnifying glass over the picture of the client's page at the top of a case study, so its small numbers can be read.
- `animated-tooltip.tsx`: each logo in the "Trusted by" line names its brand on hover.
- `link-preview.tsx`: the hero's numbers link to the case study they come from and preview the client's page on hover. Set which case studies with `proof` on each entry of `stats` in `src/content/site.ts`.
- Focus cards, as a few lines of CSS in `globals.css`: in the Library and Recent work, the piece under the mouse stays lit and the others dim. Add `data-focus-group` to a list and `data-focus` to its cards to use it elsewhere.

## Run locally

```bash
npm install
npm run dev   # http://localhost:3000
```

## Sending the forms

The project brief and the Free Orbit Check are sent to the studio's inbox by the site, through [Resend](https://resend.com). Each one arrives as a plain email with the visitor's address as the reply-to, so answering the email answers them.

Set up once:

1. Create a Resend account **with the address the messages should arrive at** (the one in `src/content/site.ts`).
2. Create an API key in Resend (API Keys → Create).
3. In Vercel: Project → Settings → Environment Variables, add `RESEND_API_KEY` with that key, then redeploy.

That is enough to start receiving. To send from your own domain (better for staying out of spam), verify the domain in Resend (Domains → Add, then add the DNS records it shows) and set `RESEND_FROM`, for example `Leiluna Studio <hello@leilunastudio.com>`. To deliver somewhere other than the site's email, set `BRIEF_TO`; this needs a verified domain. All three are listed in `.env.example`.

What visitors see:

- **Sent:** a confirmation saying where the reply will go.
- **Not sent** (offline, the email service down, a wrong key): a plain message beside the button. Everything they typed stays, and they can try again, copy the text, or open it in their own email app.
- **No key set:** the forms open the visitor's own email app with the message written out, as they did before the site could send. Nothing breaks if the key is missing.

If messages stop arriving, the reason is in Vercel → Logs, on lines starting `[send]`.

## Deploy

Pushing to GitHub triggers a Vercel deploy automatically:
- pushes to `main` update the live site
- pushes to any other branch get their own preview URL, except branches starting with `claude/`: turn one on by adding `"<branch name>": true` under `git.deploymentEnabled` in `vercel.json`
