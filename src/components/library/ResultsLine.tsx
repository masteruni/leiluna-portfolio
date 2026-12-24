"use client";

import type { Piece } from "@/content/library";
import { site } from "@/content/site";
import { picksPath, usePicks } from "@/lib/picks";
import { ShareButton } from "../ShareButton";
import { addressOf, madeOf, suits, titleOf, type View } from "./view";

// Above a set of pieces someone has chosen: what it is, what's in it and who that kind of work is good for (unless they've
// said who it's for themselves), with the way back and a link to send it by.
export function ResultsLine({ view, list, onClear }: { view: View; list: Piece[]; onClear: () => void }) {
  const picks = usePicks();
  const mine = view.tab === "picks";
  return (
    <div className="library-line">
      <h3 className="library-line-title">{titleOf(view)}</h3>
      <p className="library-line-text">
        {mine ? (
          "Kept on this device. They go along with your brief."
        ) : (
          <>
            {madeOf(view, list)}. {view.kind && !view.industry && suits(view.kind)}
          </>
        )}
      </p>
      <div className="library-line-tools">
        {mine ? (
          picks.length > 0 && <ShareButton title="A shortlist from Leiluna Studio" url={picksPath(picks)} what="shortlist" label="Share this list" />
        ) : (
          <>
            <button type="button" onClick={onClear} className="library-text-button">
              Clear
            </button>
            <ShareButton title={`${titleOf(view)}, by ${site.name}`} url={addressOf(view)} what="library view" label="Share this view" />
          </>
        )}
      </div>
    </div>
  );
}
