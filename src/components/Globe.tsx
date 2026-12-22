import Image from "next/image";
import type { ReactNode } from "react";
import one from "@/assets/moons/world-1.webp";
import two from "@/assets/moons/world-2.webp";
import three from "@/assets/moons/world-3.webp";
import four from "@/assets/moons/world-4.webp";
import five from "@/assets/moons/world-5.webp";

const worlds = [one, two, three, four, five];

// The five services as five small worlds, one each: our moon, a banded rose giant, a ringed pale one, a deep rose moon,
// and a dusk-coloured giant with a storm (stills from src/assets/moons/draw.py, lit from the front). `shade` is the
// night side laid over the ball (a span with .orbit-shade), so its owner can turn it towards the light.
export function Globe({ i, sizes, shade }: { i: number; sizes: string; shade: ReactNode }) {
  const kind = i % worlds.length;
  const ringed = kind === 2;
  return (
    <span className="absolute inset-0">
      {/* the far half of the ring, behind the ball */}
      {ringed && <Ring d="M-26 62A78 19 -14 0 1 126 38" />}
      <Image src={worlds[kind]} alt="" sizes={sizes} className="absolute inset-0 size-full" />
      {shade}
      {ringed && <Ring d="M126 38A78 19 -14 0 1 -26 62" />}
    </span>
  );
}

function Ring({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
      <path d={d} className="globe-ring" />
    </svg>
  );
}
