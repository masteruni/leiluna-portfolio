"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { services } from "@/content/site";
import { LoopVideo } from "../LoopVideo";
import { Mark } from "../Mark";
import { ArrowCircle } from "../ui";
import { examples, isStory, pictureOf, wordsFor } from "./examples";
import { ExampleLink } from "./ExampleLink";

// The light at the centre of the system: a round window onto a real piece of the service in view, its silent preview
// playing over its still, half a crescent of shade on the side away from the light. A service without an example
// has the studio's mark glowing there instead. The window and the few words under the orbits are one link to the piece.
export function OrbitWindow({ active }: { active: number }) {
  // One film at a time: the last one keeps playing until its picture has faded, and only then the next one is fetched.
  const [playing, setPlaying] = useState(active);
  useEffect(() => {
    const id = window.setTimeout(() => setPlaying(active), 500);
    return () => window.clearTimeout(id);
  }, [active]);

  const { shown } = examples[services[active].id];
  const x = shown[0];
  return (
    <div className="orbit-window">
      <div aria-hidden className="orbit-glass night">
        {services.map((s, i) => {
          const { shown: [e], look, start = 0 } = examples[s.id];
          const picture = e && pictureOf(e);
          return (
            <span key={s.id} className="orbit-view" data-on={i === active || undefined} style={{ "--look": look } as CSSProperties}>
              {picture ? (
                <>
                  <Image src={picture} alt="" fill sizes="24vw" className="object-cover" />
                  {!isStory(e) && e.preview && i === playing && <LoopVideo src={`${e.preview}#t=${start}`} />}
                </>
              ) : (
                <span className="orbit-view-mark">
                  <Mark width={184} height={192} className="h-auto w-[46%]" />
                </span>
              )}
            </span>
          );
        })}
      </div>
      <WindowLight />
      {x && (
        <ExampleLink x={x} from={shown} className="orbit-see group">
          <span data-art aria-hidden className="absolute inset-0 rounded-full" />
          <Caption key={active} words={wordsFor(x)} />
        </ExampleLink>
      )}
    </div>
  );
}

// The glow round the window, the night side over its picture and its pale rim, in hundredths of its width. The first two are
// cut to the shapes that show, a ring and a crescent, so there's half as much to draw again when someone zooms in.
function WindowLight() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="orbit-light over-night">
      <defs>
        <radialGradient id="orbit-glow" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="65">
          <stop offset="0.76" stopColor="var(--brand)" stopOpacity="0.38" />
          <stop offset="0.87" stopColor="var(--brand)" stopOpacity="0.12" />
          <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="orbit-night" gradientUnits="userSpaceOnUse" cx="60.3" cy="39.2" r="64.7">
          <stop offset="0.665" stopColor="#050506" stopOpacity="0" />
          <stop offset="0.86" stopColor="#050506" stopOpacity="0.6" />
          <stop offset="1" stopColor="#050506" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id="orbit-rim" x1="0" y1="0.7" x2="1" y2="0.3">
          <stop offset="0" stopColor="var(--paper)" stopOpacity="0.15" />
          <stop offset="1" stopColor="var(--paper)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="57.5" fill="none" stroke="url(#orbit-glow)" strokeWidth="15" />
      <path d="M41.3 0.5A50.25 50.25 0 1 0 99.9 56.1A43.1 43.1 0 1 1 41.3 0.5Z" fill="url(#orbit-night)" />
      <circle cx="50" cy="50" r="50" fill="none" stroke="url(#orbit-rim)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Caption({ words: [name, line] }: { words: [string, string] }) {
  return (
    <span className="orbit-caption fade-in">
      <span>
        <span className="orbit-caption-name">{name}</span>
        <span className="sr-only">, </span>
        <span className="orbit-caption-line">{line}</span>
      </span>
      <ArrowCircle size="sm" tone="outline" />
    </span>
  );
}
