"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Piece } from "@/content/library";
import { LoopVideo } from "../LoopVideo";
import { buttonClass } from "../ui";

// (an empty picture: without a poster Chrome lays a gray one over the still until the video has loaded)
const nothing = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const protect = { controlsList: "nodownload noplaybackrate noremoteplayback", disablePictureInPicture: true, disableRemotePlayback: true } as const;

// The sound the visitor chose carries over from one video to the next.
const sound = { muted: false, volume: 1 };

// The browser's own player: everyone knows it, and it brings the keyboard, captions and full screen along. It has no
// background, so the still under it holds the place until there's a moving picture. `closing`: the sound stops at once.
function Player({ p, closing, focus }: { p: Piece; closing: boolean; focus: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [trouble, setTrouble] = useState<"slow" | "failed" | null>(null);
  const timer = useRef(0);
  const ours = useRef(false); // the sound was turned off by us, not by the visitor

  const play = () => {
    const v = ref.current;
    if (!v) return;
    wait();
    v.play().catch((e: DOMException) => {
      // An iPhone only lets sound start from a press, and a swipe isn't one. It plays without sound then; the speaker in
      // its bar turns it on.
      if (e.name !== "NotAllowedError" || v.muted) return;
      ours.current = true;
      v.muted = true;
      v.play().catch(() => {});
    });
  };
  // Nothing moving after a second and a half: say what it's doing.
  const wait = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const v = ref.current;
      if (v && !v.paused && v.readyState < 3) setTrouble("slow");
    }, 1500);
  };
  const settled = () => {
    window.clearTimeout(timer.current);
    setTrouble((t) => (t === "slow" ? null : t)); // (a video that fails is paused right after: that must stay said)
  };

  const start = useEffectEvent(() => {
    const v = ref.current;
    if (!v) return;
    v.src = p.src;
    v.muted = sound.muted;
    v.volume = sound.volume;
    if (focus) v.focus({ preventScroll: true });
  });
  const go = useEffectEvent(() => play());
  useEffect(() => {
    const v = ref.current;
    start();
    return () => {
      window.clearTimeout(timer.current);
      // (without this a browser may go on loading a video nobody sees any more)
      v?.pause();
      v?.removeAttribute("src");
      v?.load();
    };
  }, []);
  useEffect(() => {
    if (closing) ref.current?.pause();
    else go();
  }, [closing]);

  return (
    <>
      <video
        {...protect}
        ref={ref}
        tabIndex={0}
        controls
        loop
        playsInline
        poster={nothing}
        aria-label={`${p.title}. ${p.about}`}
        onPlaying={settled}
        onPause={settled}
        onWaiting={wait}
        onVolumeChange={(e) => {
          if (ours.current) ours.current = false;
          else Object.assign(sound, { muted: e.currentTarget.muted, volume: e.currentTarget.volume });
        }}
        onError={() => setTrouble("failed")}
        className="viewer-film"
      >
        {p.captions && <track kind="captions" src={p.captions} srcLang="en" label="English" default />}
      </video>
      <p role="status" className="viewer-wait">
        {trouble === "slow" && "Loading the video"}
      </p>
      {trouble === "failed" && (
        <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-ink-2 p-6 text-center">
          <p className="text-lg">This video didn’t load.</p>
          <button
            type="button"
            className={buttonClass("solid", "md")}
            onClick={() => {
              setTrouble(null);
              ref.current?.focus({ preventScroll: true }); // (this button is about to go)
              ref.current?.load();
              play();
            }}
          >
            Try again
          </button>
        </div>
      )}
    </>
  );
}

// A piece's video, over its still.
//   play="off"  only the still: the pieces beside the one on show in the viewer
//   play="ask"  waits for its button: on a slow connection, and `onPage`, a piece's own page, where a silent loop plays
//               meanwhile (without JavaScript the browser's player is there from the start)
//   play="now"  starts at once: the visitor has just pressed its tile
export function Film({ p, play, onPage = false, closing = false, sizes }: { p: Piece; play: "off" | "ask" | "now"; onPage?: boolean; closing?: boolean; sizes: string }) {
  const [asked, setAsked] = useState(false);
  const words = p.silent ? "Play" : "Play with sound";
  return (
    <>
      {p.poster && <Image src={p.poster} alt="" fill sizes={sizes} loading="eager" fetchPriority={onPage ? "high" : undefined} className="object-cover" />}
      {play === "ask" && !asked && (
        <>
          {onPage && p.preview && <LoopVideo src={p.preview} />}
          <button type="button" onClick={() => setAsked(true)} aria-label={`${words}: ${p.title}`} data-top={p.own || undefined} className="viewer-play">
            <span className={buttonClass("solid", "lg")}>
              <Play aria-hidden className="size-5 fill-current" /> <span>{words}</span>
            </span>
          </button>
          {onPage && (
            <noscript>
              <video src={p.src} poster={p.poster} controls playsInline preload="none" aria-label={p.title} className="viewer-film" />
            </noscript>
          )}
        </>
      )}
      {(play === "now" || (play === "ask" && asked)) && <Player p={p} closing={closing} focus={asked} />}
    </>
  );
}
