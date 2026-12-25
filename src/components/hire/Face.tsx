import Image from "next/image";
import type { Founder } from "@/content/hire";

// A founder's face in a round, placed by `face` in site.ts. The words beside it say who it is.
export function Face({ f }: { f: Founder }) {
  if (!f.photo) return null;
  return (
    <span aria-hidden className="hire-face">
      <Image src={f.photo} alt="" width={360} height={540} sizes="230px" style={{ width: `${f.face.zoom * 100}%`, translate: `${-f.face.x * 100}% ${-f.face.y * 100}%` }} />
    </span>
  );
}
