import Image from "next/image";
import type { CSSProperties } from "react";
import { LoopVideo } from "../LoopVideo";
import { shapeOf, stillOf } from "../pieceLook";
import type { Slide } from "./slides";

const sizes = "(min-width: 60rem) 22rem, 19rem"; // how wide a card gets (stories.css)

// One slide of a story, filling its card. `on`: it's the one being shown, so its film plays; the others are only stills.
export function SlideArt({ s, on }: { s: Slide; on: boolean }) {
  switch (s.kind) {
    case "picture":
      // (it starts under the client's name, so it runs off the bottom of the card)
      return (
        <div className="stories-picture">
          <Image src={s.src} alt={s.alt} fill sizes={sizes} className="object-cover object-top" />
        </div>
      );
    case "number":
      return (
        <div className="stories-number">
          {s.art && <Image src={s.art} alt="" fill sizes="30rem" />}
          <p>
            <b>{s.value}</b> <span>{s.label}</span>
          </p>
        </div>
      );
    case "scale":
      // the disc really is that many times the dot's area, so their widths compare by the square root
      return (
        <div className="stories-scale" style={{ "--dot": 1 / Math.sqrt(s.ratio) } as CSSProperties}>
          <p className="stories-disc">
            <b>{s.value}</b> <span>{s.what}</span>
          </p>
          {s.than && (
            <p className="stories-dot">
              <span className="sr-only">vs. </span>
              {s.than}
            </p>
          )}
        </div>
      );
    case "piece": {
      const still = stillOf(s.piece);
      const whole = Math.abs(shapeOf(s.piece) - 9 / 16) > 0.02; // (another shape than the card's: shown whole, on its own colour)
      return (
        <div className="absolute inset-0" style={{ background: s.color }}>
          {still && <Image src={still} alt={`${s.piece.style ?? "Piece"}: ${s.piece.title}`} fill sizes={sizes} className={whole ? "object-contain" : "object-cover"} />}
          {on && s.piece.preview && <LoopVideo src={s.piece.preview} />}
        </div>
      );
    }
    case "reels":
      return (
        <div className="stories-reels">
          <ol>
            {s.reels.top.map((r) => (
              <li key={r.words}>
                <span>{r.words}</span> <b>{r.views}</b>
              </li>
            ))}
          </ol>
          <p>{s.reels.caption}</p>
        </div>
      );
  }
}
