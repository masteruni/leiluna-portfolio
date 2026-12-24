"use client";

import Image from "next/image";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Piece } from "@/content/library";
import { buttonClass } from "../ui";
import { Compare } from "./Compare";

const protect = { controlsList: "nodownload noplaybackrate noremoteplayback", disablePictureInPicture: true, disableRemotePlayback: true } as const;

// The sound the visitor chose carries over from one video to the next.
const sound = { muted: false, volume: 1 };

function Player({ p, play }: { p: Piece; play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = sound.muted;
    v.volume = sound.volume;
    // (it was opened by the visitor's own press, so it may start with sound; if a browser still says no, its own play
    // button is right there)
    if (play) v.play().catch(() => {});
    return () => v.pause();
  }, [play]);
  return (
    <>
      <video
        {...protect}
        ref={ref}
        src={p.src}
        poster={p.poster}
        controls
        loop
        playsInline
        preload={play ? "auto" : "metadata"}
        aria-label={`${p.title}. ${p.about}`}
        onVolumeChange={(e) => Object.assign(sound, { muted: e.currentTarget.muted, volume: e.currentTarget.volume })}
        onError={() => setFailed(true)}
        className="absolute inset-0 size-full bg-black object-contain"
      >
        {p.captions && <track kind="captions" src={p.captions} srcLang="en" label="English" default />}
      </video>
      {failed && (
        <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-ink-2 p-6 text-center">
          <p className="text-lg">This video didn&rsquo;t load.</p>
          <button
            type="button"
            className={buttonClass("solid", "md")}
            onClick={() => {
              setFailed(false);
              ref.current?.load();
              ref.current?.play().catch(() => {});
            }}
          >
            Try again
          </button>
        </div>
      )}
    </>
  );
}

// One slide giving way to the next. `instant` (an arrow key) skips the crossfade.
const slideFade: Variants = {
  enter: (instant: boolean) => ({ opacity: instant ? 1 : 0 }),
  center: (instant: boolean) => ({ opacity: 1, transition: { duration: instant ? 0 : 0.3 } }),
  exit: (instant: boolean) => ({ opacity: 0, transition: { duration: instant ? 0 : 0.25 } }),
};

// A piece at full size: its video with sound, its slides, its before and after, or the picture itself. It fills the frame
// it's put in, which has the piece's shape. `play`: a video starts at once (only after the visitor asked for it).
export function PieceMedia({ p, play = false, slide, onSlide, instant = false, sizes }: {
  p: Piece;
  play?: boolean;
  slide: number;
  onSlide: (to: number) => void;
  instant?: boolean;
  sizes: string;
}) {
  if (p.kind === "video") return <Player key={p.id} p={p} play={play} />;
  if (p.compare) return <Compare key={p.id} p={{ ...p, compare: p.compare }} sizes={sizes} />;
  // Long infographics open at full width and scroll inside the frame.
  if (p.format === "long")
    return (
      <div data-lenis-prevent tabIndex={0} role="region" aria-label={`${p.title}, scroll to read`} className="absolute inset-0 overflow-y-auto overscroll-contain">
        <Image src={p.src} alt={p.about} width={0} height={0} sizes={sizes} className="h-auto w-full" />
      </div>
    );
  const count = p.slides?.length ?? 1;
  const name = p.slideLabels?.[slide] ?? `Slide ${slide + 1} of ${count}`;
  return (
    <>
      <AnimatePresence initial={false} mode="popLayout" custom={instant}>
        <motion.div key={`${p.id}-${slide}`} className="absolute inset-0" custom={instant} variants={slideFade} initial="enter" animate="center" exit="exit">
          <Image src={p.slides?.[slide] ?? p.src} alt={count > 1 ? `${name}. ${p.about}` : p.about} fill sizes={sizes} className="object-contain" />
        </motion.div>
      </AnimatePresence>
      {count > 1 && (
        <>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => slide + d >= 0 && slide + d < count && onSlide(slide + d)}
              // (still takes the keyboard at either end, so the visitor's place isn't lost)
              aria-disabled={(d < 0 ? slide === 0 : slide === count - 1) || undefined}
              aria-label={d < 0 ? "Previous slide" : "Next slide"}
              className={`viewer-turn ${d < 0 ? "left-3" : "right-3"}`}
            >
              {d < 0 ? "←" : "→"}
            </button>
          ))}
          {p.slideLabels ? (
            <div role="group" aria-label="Before or after" className="viewer-sides">
              {p.slideLabels.map((label, i) => (
                <button key={label} type="button" onClick={() => onSlide(i)} aria-pressed={i === slide}>
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <div className="viewer-dots">
              {p.slides!.map((src, i) => (
                <button key={src} type="button" onClick={() => onSlide(i)} aria-label={`Slide ${i + 1}`} aria-current={i === slide || undefined} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
