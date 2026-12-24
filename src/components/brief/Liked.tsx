"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Piece } from "@/content/library";
import { removePick, setPicks, usePicks } from "@/lib/picks";
import { useRoving } from "@/lib/roving";
import { stillOf, tintOf } from "../pieceLook";

// A piece's picture, small: they all share one shape here, so a mixed handful still makes a tidy row.
export function Cover({ p }: { p: Piece }) {
  return (
    <span className="brief-cover" style={tintOf(p)}>
      <Image src={stillOf(p)!} alt="" fill sizes="48px" className="object-cover object-top" />
    </span>
  );
}

// The pieces the visitor picked in the Library, which go along with the brief: on every step, so it's clear they came
// with them. Each cover takes its piece out again, with a moment to undo it (until the next step).
export function Liked({ step }: { step: number }) {
  const picks = usePicks();
  const [out, setOut] = useState<{ p: Piece; before: Piece[]; step: number } | null>(null); // the one just taken out
  const undo = out?.step === step && !picks.includes(out.p) ? out : null;
  const box = useRef<HTMLDivElement>(null);
  const roving = useRoving(picks.length);

  const take = (p: Piece, i: number) => {
    const neighbor = picks[i + 1] ?? picks[i - 1];
    setOut({ p, before: picks, step });
    removePick(p.id);
    // The keyboard moves on to the next cover, or to "Undo" after the last one.
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(neighbor ? `[data-cover="${neighbor.id}"]` : "[data-undo]")?.focus({ preventScroll: true }));
  };

  if (!picks.length && !undo) return null;
  const only = picks.length === 1 && !undo ? picks[0] : null;
  return (
    <div ref={box} className="brief-liked" data-only={only ? "" : undefined}>
      <p className="brief-liked-words">
        <span className="text-paper/65">{picks.length ? "You liked" : "Nothing picked"}</span>
        {only && <span className="line-clamp-2 font-medium leading-snug">{only.title}</span>}
        {/* says so aloud, and offers the way back */}
        <span role="status">
          {undo && (
            <>
              <span className="sr-only">Removed {undo.p.title}.</span>
              <button type="button" data-undo onClick={() => setPicks(undo.before)} className="brief-link">
                Undo<span className="sr-only"> and keep {undo.p.title}</span>
              </button>
            </>
          )}
        </span>
      </p>
      {picks.length > 0 && (
        <ul className="brief-covers" aria-label="Pieces you liked, sent with your brief" {...roving.row}>
          <AnimatePresence initial={false} mode="popLayout">
            {picks.map((p, i) => (
              <motion.li key={p.id} layout="position" exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
                <button type="button" {...roving.stop(i)} data-cover={p.id} onClick={() => take(p, i)} aria-label={`Remove ${p.title}`} title={`Remove ${p.title}`} className="brief-cover-button press">
                  <Cover p={p} />
                  <span className="brief-cover-x">
                    <X aria-hidden className="size-3" strokeWidth={2.5} />
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
