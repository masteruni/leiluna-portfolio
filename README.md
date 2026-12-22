# Leiluna Studio

**Your story. Our creative orbit.**
Website for Leiluna Studio: social media management, content creation and AI workflows.
Built with Next.js, Tailwind CSS, Motion and Lenis, and deployed on Vercel at [leilunastudio.com](https://leilunastudio.com).

## Edit the content (no design knowledge needed)

| What | Where |
| --- | --- |
| Email, socials, headline, manifesto, services, stats, process (and what each phase delivers), founders, FAQs, testimonials, reply time, `updated` date | `src/content/site.ts` |
| Section order and numbering ("(03) Selected work") | `src/lib/sections.ts` |
| Portfolio projects and case studies (per brand) | `src/content/projects.ts` |
| The Library: single reels, videos and graphics by style and industry | `src/content/library.ts` (files go in `public/library/`) |
| Client logos in the "Trusted by" line (hero and contact) | `clients` in `src/content/site.ts` (logos go in `public/clients/`) |
| Brand colors | the `:root` block at the top of `src/app/globals.css` |
| Founder photos | add e.g. `public/team/juri.jpg`, then set `photo: "/team/juri.jpg"` in `site.ts` |
| Project images / videos | add files to `public/work/` and set `cover` / `video` on the project |
| Logo files | `public/brand/` (mark, wordmark, full logo) |

Anything marked `[PLACEHOLDER]` is sample content.

## The experience, section by section

1. **Intro:** an eclipse. The dark disc slides over the moon while the page loads, holds for a moment as a ring of light, and the ring opens onto the page (first visit per session; any key or tap skips it).
2. **Hero:** a wall of our own reel covers riding slow arcs over a pink horizon, behind the headline (`src/components/HeroWall.tsx`). It holds still on touch screens.
3. **Trusted by:** the brands we've worked with, over two rows drifting in opposite directions. They pause off screen.
4. **Selected work:** each case study as a full-width scene in the client's own colours (`src/components/caseLook.ts` picks the staging from the project's content).
5. **Founders:** Mj and Sven side by side, each in front of the moon, with tabs.
6. **A month with us:** a sample content calendar on paper. Pick a day to see its production sheet.
7. **Services ("five orbits"):** a pinned orbital system; each service brings its own small world to the front. On phones, a list that opens.
8. **Recent work:** the newest client pieces, as a row to swipe.
9. **The Library:** individual reels, videos and graphics on labelled shelves, filterable by format and industry. Videos autoplay silently when visible, and clicking opens a full-screen viewer with sound.
10. **How we work:** the five phases as five real phases of the moon.
11. **Testimonials:** large serif quotes; appears automatically once `testimonials` in `site.ts` has an entry.
12. **Questions:** on paper, the headline staying beside the list on wide screens.
13. **Contact:** the paper ends in a curve (`src/components/Dusk.tsx`) and a pink moon rises behind the call to action (`src/components/MoonRise.tsx`).

The still moons and the five service worlds are drawn by a script, `src/assets/moons/draw.py` (Python with NumPy and Pillow; it takes a few minutes). Run it again only to change how they look.

Motion respects the "reduce motion" accessibility setting, and effects that follow the pointer appear only on devices with a mouse.

Also built in: a scroll-progress line and a small moon marking the current section in the header, smooth in-page anchor scrolling, focus-trapped dialogs (menu, library viewer, showreel), a project brief that keeps its draft for the session, Share buttons and previous/next links on case studies, an on-brand error page, a web-app manifest, and long-lived CDN caching for videos and images.

## Components from shadcn and Aceternity UI

`components.json` lets the shadcn CLI add components from the shadcn and [Aceternity UI](https://ui.aceternity.com) registries:

```bash
npx shadcn@latest add @aceternity/<component>
```

They land in `src/components/ui/` (lower-case file names, next to the site's own pieces) and are then restyled with the brand colours in `globals.css`. Don't run `shadcn init`: it would overwrite the palette. In use so far:

- `lens.tsx`: a magnifying glass over the screenshots in a case study's gallery, so their small numbers can be read.
- `animated-tooltip.tsx`: each logo in the "Trusted by" line names its brand on hover.
- `moving-border.tsx`: the light orbiting the rim of the "Orbit Check" buttons.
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
- pushes to any other branch get their own preview URL
