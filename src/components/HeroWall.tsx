import Image from "next/image";
import type { CSSProperties } from "react";
import { pieces } from "@/content/library";

const RINGS = 3;
const PER_RING = 8;

// The order the covers sit in, eight to a ring from the top ring down, set by eye: neighbours differ in colour, faces
// and products take turns, and pieces for the same brand or with the same person are kept apart. The fifth in
// each ring starts in the middle of the screen (on a phone, the first ring's is the one on show). Reels added to the
// Library later follow after these.
const ORDER = [
  "kinetic-typography", "ramen-ad", "supreme-hoodie-film", "lipstick-ad", "promotion-reel", "dbtk-jersey-film", "lot-to-home", "trading-reel",
  "lumiere-skincare-ad", "editor-tips-reel", "outfit-details", "spotify-waveform-logo", "sephora-haul", "supreme-vanson-puffer-film", "muse-beauty-edit", "overtrading-reel",
  "relationship-story-reel", "capcut-ad", "masterclass-reel", "dior-foundation-review", "realestate-reel", "spotify-spec-ad", "fenty-foundation-review", "supreme-thermal-film",
];
const place = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);

// Vertical Library reels with a cover, for the wall behind the hero.
const reels = pieces.filter((p) => p.kind === "video" && p.format === "reel" && p.poster).sort((a, b) => place(a.id) - place(b.id));

// The reel wall behind the hero: real reel covers riding three wide arcs over the horizon, like things in orbit, bright
// at the edges of the screen and lost in the dark behind the headline. With a mouse the arcs turn very slowly, each the
// opposite way to the next; on touch screens and with reduced motion they hold still. Every arc has eight covers of its
// own, and eight span the screen, so no reel is seen twice at once. Decorative only: hidden from screen readers and not
// clickable. The geometry is in hero.css.
export function HeroWall() {
  if (reels.length < PER_RING) return null;
  return (
    // (Its own stacking context and layer, under the copy: on a phone's pinch-zoom the browser otherwise reshuffles the
    // moving rows and can flash a tile above the headline.)
    <div aria-hidden className="hero-wall pointer-events-none absolute inset-0 isolate z-0 overflow-hidden">
      {Array.from({ length: RINGS }, (_, r) => {
        const set = Array.from({ length: PER_RING }, (_, k) => reels[(r * PER_RING + k) % reels.length]);
        // Slots counted from the middle of the screen. Each arc turns by exactly one set, so it also carries a set's
        // worth of tiles off screen to the left; still arcs don't need those (`hero-tile-spare`).
        return (
          <div key={r} className={`hero-ring ${r % 2 ? "hero-ring-back" : ""}`} style={{ "--k": r } as CSSProperties}>
            {Array.from({ length: PER_RING * 2 + 1 }, (_, n) => {
              const slot = n - PER_RING * 1.5;
              const p = set[n % PER_RING];
              return (
                <div key={n} className={`hero-tile ${slot < -PER_RING / 2 ? "hero-tile-spare" : ""}`} style={{ "--slot": slot } as CSSProperties}>
                  <Image
                    src={p.poster!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 15vw, 38vw"
                    className="object-cover"
                    loading={slot < -PER_RING / 2 ? "lazy" : "eager"}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
      <div className="hero-shade absolute inset-0" />
    </div>
  );
}
