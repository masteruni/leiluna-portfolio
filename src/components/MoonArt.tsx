import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import full from "@/assets/moons/full.webp";
import phase1 from "@/assets/moons/phase-1.webp";
import phase2 from "@/assets/moons/phase-2.webp";
import phase3 from "@/assets/moons/phase-3.webp";
import phase4 from "@/assets/moons/phase-4.webp";
import rose from "@/assets/moons/rose.webp";

// The moon, as still pictures drawn once by src/assets/moons/draw.py: one ground with its seas and craters, lit by a sun
// that moves, so the founders' portraits, the five phases and the menu all show the same moon. A plain picture costs
// nothing to scroll past and zooms cleanly.
const moons = { "1": phase1, "2": phase2, "3": phase3, "4": phase4, full, rose } satisfies Record<string, StaticImageData>;

export function Moon({
  phase,
  halo = 0,
  sizes,
  className = "",
}: {
  phase: keyof typeof moons; // 1 (a first sliver) to 4 (nearly full), full, or rose (nearly full, in the pink)
  halo?: number; // how strongly it lights the sky around it, 0 to 1
  sizes: string;
  className?: string;
}) {
  return (
    <span aria-hidden className={`moon ${className}`} style={{ "--halo": halo } as CSSProperties}>
      <Image src={moons[phase]} alt="" sizes={sizes} className="moon-face" />
    </span>
  );
}
