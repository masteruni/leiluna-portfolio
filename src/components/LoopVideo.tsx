"use client";

import { useEffect, useRef, useState } from "react";
import { addLoop, goEasy } from "@/lib/loops";
import { useStill } from "@/lib/still";

// A silent, looping preview laid over its poster (put the poster under it, as an ordinary image). It's fetched when it
// comes within a screen of the visitor and taken away again two screens off, so a long page never holds dozens of
// players; it fades in once it's really playing, so there's never a flash or an empty frame. lib/loops.ts decides which
// ones play. With motion paused or reduced, or on a slow connection, only the poster shows.
export function LoopVideo({ src, className = "" }: { src: string; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [started, setStarted] = useState(false);
  const still = useStill();
  const mounted = near && !still;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // (the connection is only looked at here: a loop that's playing stays when it's rated slower)
    const come = new IntersectionObserver((seen) => seen.at(-1)!.isIntersecting && !goEasy() && setNear(true), { rootMargin: "100% 25%" });
    const go = new IntersectionObserver((seen) => !seen.at(-1)!.isIntersecting && setNear(false), { rootMargin: "200% 100%" });
    come.observe(el);
    go.observe(el);
    return () => {
      come.disconnect();
      go.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!mounted || !box.current || !video.current) return;
    const remove = addLoop(box.current, video.current);
    return () => {
      remove();
      setStarted(false);
    };
  }, [mounted, src]);

  return (
    <span ref={box} aria-hidden className={`absolute inset-0 ${className}`}>
      {mounted && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="metadata"
          tabIndex={-1}
          onPlaying={() => setStarted(true)}
          data-on={started || undefined}
          className="work-video"
        />
      )}
    </span>
  );
}
