"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { pieces, works, worksOf, type Piece } from "@/content/library";
import { brief, site } from "@/content/site";
import { picksPath, removePick, setPicks, usePicks } from "@/lib/picks";
import { useStartWith } from "@/lib/want";
import { JobPostLink } from "../hire/JobPostLink";
import { countOf, shapeOf, videoOf } from "../pieceLook";
import { ShareButton } from "../ShareButton";
import { buttonClass } from "../ui";
import { inRows, LARGE } from "./fitRows";
import { FromStudio } from "./FromStudio";
import { PieceRow } from "./PieceRow";

// For someone with nothing saved yet: one upright piece of each of the first kinds of work, so they fill their rows.
const starters = [...new Set(works.flatMap((w) => pieces.find((p) => worksOf(p).includes(w) && shapeOf(p) <= 1 && !p.sample) ?? []))].slice(0, 6);

// A shortlist. The pieces of a shared link, which is how the two of us answer someone who's looking for a studio and how a
// visitor shows a few to their team; or this visitor's own picks, when the link carries none.
export function PicksList({ shared }: { shared: Piece[] }) {
  const own = usePicks();
  const here = useSyncExternalStore(noChange, () => true, () => false); // (what's saved is only known in the browser)
  if (shared.length) return <Shortlist list={shared} shared />;
  if (!here) return <Waiting />;
  return <OwnPicks list={own} />;
}
const noChange = () => () => {};

function Shortlist({ list, shared = false, onRemove }: { list: Piece[]; shared?: boolean; onRemove?: (p: Piece) => void }) {
  const startWith = useStartWith();
  const start = (
    <button type="button" onClick={() => startWith(list)} className={buttonClass("primary", "lg", "picks-start text-base!")}>
      Start a project with {list.length === 1 ? "this" : "these"}
    </button>
  );
  const them = list.length === 1 ? "it" : "any of them";
  return (
    <>
      <div className="picks-words">
        <h1 className="title-inner picks-title">{shared ? "Picked for you." : "Your picks."}</h1>
        <p className="picks-count">{[countOf(list), videoOf(list)].filter(Boolean).join(", ")}.</p>
        <p className="picks-note">
          {!shared
            ? "Kept on this device. They go along with your brief."
            : list.some((p) => p.kind === "video")
              ? `Open ${them} to watch it in full, with sound.`
              : `Open ${them} to see it in full.`}
        </p>
        <div className="picks-do">
          {start}
          <ShareButton title={`A shortlist from ${site.name}`} url={picksPath(list)} what="shortlist" label="Share this list" className="picks-share text-base!" />
          <p className="picks-role">
            {brief.role}? <JobPostLink>Send us the job post</JobPostLink>
          </p>
        </div>
        {shared && <FromStudio className="picks-from" />}
      </div>
      <div className="picks-list" data-one={list.length === 1 || undefined} style={{ "--shape": shapeOf(list[0]) } as CSSProperties}>
        <PieceRow
          list={inRows(list, shapeOf, LARGE)}
          rows={[0, LARGE, LARGE, 1.3]}
          across={60}
          large
          action={
            onRemove &&
            ((p) => (
              <button type="button" onClick={() => onRemove(p)} aria-label={`Remove ${p.title}`} className="picks-remove press">
                Remove
              </button>
            ))
          }
        />
        {/* On a phone the first button is far up the page by now. */}
        <div className="picks-end">
          <div className="w-full lg:hidden">{start}</div>
          <Link href="/#library" className="viewer-story">
            See the whole Library <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </>
  );
}

// This visitor's own: each piece can be taken out, with a moment to undo it.
function OwnPicks({ list }: { list: Piece[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [out, setOut] = useState<{ p: Piece; at: number } | null>(null); // the one just taken out
  const undo = out && !list.some((p) => p.id === out.p.id) ? out : null;
  const focus = (selector: string, options?: FocusOptions) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(selector)?.focus(options));

  return (
    <div ref={box} className="contents">
      {list.length ? (
        <Shortlist
          list={list}
          onRemove={(p) => {
            setOut({ p, at: list.indexOf(p) });
            removePick(p.id);
            focus("[data-undo]", { preventScroll: true }); // (the button that was pressed is gone)
          }}
        />
      ) : (
        <Empty />
      )}
      <p role="status" className="picks-undo">
        {undo && (
          <>
            <span>Removed “{undo.p.title}”</span>
            <button
              type="button"
              data-undo
              onClick={() => {
                setPicks([...list.slice(0, undo.at), undo.p, ...list.slice(undo.at)]);
                focus(`[data-piece="${undo.p.id}"]`);
              }}
            >
              Undo
            </button>
          </>
        )}
      </p>
    </div>
  );
}

function Empty() {
  return (
    <div className="picks-empty">
      <h1 className="title-inner picks-title">Your picks.</h1>
      <p className="section-intro text-balance">Nothing saved yet. Press Save on a piece in the Library and it’s kept here, on this device, to share with your team or send along with your brief.</p>
      <Link href="/#library" className={buttonClass("primary", "lg", "mt-8 text-base!")}>
        Browse the Library
      </Link>
      <h2 className="mt-16 font-display text-3xl font-semibold tracking-[-0.035em] sm:mt-24 sm:text-4xl">A few to start with</h2>
      <PieceRow list={starters} />
    </div>
  );
}

// Until the browser has said what's saved: only what's true either way. (Without JavaScript nothing can be saved.)
function Waiting() {
  return (
    <div data-wait className="picks-empty">
      <h1 className="title-inner picks-title">Your picks.</h1>
      <noscript>
        <p className="section-intro">
          Saving pieces needs JavaScript. You can still <Link href="/#library">browse the Library</Link>.
        </p>
      </noscript>
    </div>
  );
}
