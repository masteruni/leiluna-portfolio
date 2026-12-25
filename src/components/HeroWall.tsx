import Image from "next/image";
import type { CSSProperties } from "react";
import { pieces } from "@/content/library";
import { stillOf } from "./pieceLook";

const RINGS = 3;
const PER_RING = 8;

// The order the covers sit in, eight to a ring from the top ring down, set by eye like a contact sheet: neighbours differ
// in colour, faces and products take turns, and pieces for the same brand or with the same person are kept apart. The
// fifth in each ring starts in the middle of the screen, with the fourth and sixth beside it (on a phone, the first ring's
// three are the ones on show); the third and the seventh start at the edge of the words, half in the dark; the second and
// the eighth start in the full light at the sides.
// Client films first, and none of our sample edits for famous brands: seen here without their label they would pass for
// clients. (They are in the Library, labelled.) These fill all the places there are: to hang a new reel, put its id where
// another one's is. When a reel leaves the Library the rest move up, and the places at the end go to reels that aren't
// named here (never to a sample edit) or, if there are none, to the first ones again.
const ORDER = [
  "promotion-reel", "kabogera-perfect-bar-3d-ad", "sephora-haul", "lot-to-home", "kabogera-serum-ugc", "ramen-ad", "lumiere-skincare-ad", "overtrading-reel",
  "realestate-reel", "relationship-story-reel", "kabogera-perfect-series", "md-raymundo-logo-reveal", "fenty-foundation-review", "editor-tips-reel", "kabogera-glow-app-promo", "muse-beauty-edit",
  "dior-foundation-review", "outfit-details", "kinetic-typography", "ai-edge-meeting-notes", "street-food-menu", "trading-reel", "masterclass-reel", "kabogera-distributor-call",
];
const place = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);

// The reels, and any upright poster that's named above.
const reels = pieces
  .filter((p) => p.format === "reel" && stillOf(p) && (ORDER.includes(p.id) || (p.kind === "video" && !p.sample)))
  .sort((a, b) => place(a.id) - place(b.id));

// The reel wall behind the hero: real reel covers riding three wide arcs over the horizon, like things in orbit, bright
// at the edges of the screen and lost in the dark behind the headline. With a mouse the arcs turn very slowly, each the
// opposite way to the next; on touch screens and with reduced motion they hold still. Every arc has eight covers of its
// own, and eight span the screen, so no reel is seen twice at once. Decorative only: hidden from screen readers and not
// clickable. The geometry is in hero.css.
export function HeroWall() {
  if (reels.length < PER_RING) return null;
  return (
    // (Its own stacking context, under the copy: on a phone's pinch-zoom the browser otherwise reshuffles the moving rows and
    // can flash a tile above the headline.)
    <div aria-hidden className="hero-wall pointer-events-none absolute inset-0 isolate z-0 overflow-hidden">
      {Array.from({ length: RINGS }, (_, r) => {
        const set = Array.from({ length: PER_RING }, (_, k) => reels[(r * PER_RING + k) % reels.length]);
        return (
          <div key={r} className={`hero-arc ${r % 2 ? "hero-arc-back" : ""}`} style={{ "--k": r } as CSSProperties}>
            <div className="hero-ring">
              {Array.from({ length: PER_RING * 2 + 1 }, (_, n) => {
                const p = set[n % PER_RING];
                // Slots counted from the middle of the screen. Each arc turns by exactly one set, so it also carries a
                // set's worth of tiles off screen to the left; still arcs don't need those (`hero-tile-spare`). A phone
                // shows three tiles and leaves out the others (`hero-tile-wide`). A lazy cover that isn't drawn is never
                // fetched either.
                const slot = n - PER_RING * 1.5;
                const spare = slot < -PER_RING / 2;
                const phone = r === 0 && Math.abs(slot) <= 1;
                return (
                  <div key={n} className={`hero-tile ${phone ? "" : "hero-tile-wide"} ${spare ? "hero-tile-spare" : ""}`} style={{ "--slot": slot } as CSSProperties}>
                    <Image
                      src={stillOf(p)!}
                      alt=""
                      fill
                      sizes="(min-aspect-ratio: 5/3) 14vw, 23vh" // the tile's width, --w in hero.css
                      className="object-cover"
                      loading={phone ? "eager" : "lazy"}
                      fetchPriority={phone && !slot ? "high" : undefined}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="hero-shade absolute inset-0" />
    </div>
  );
}
