import { Maximize2 } from "lucide-react";
import type { CSSProperties } from "react";
import { captionOf } from "../pieceLook";
import { PieceArt } from "../PieceArt";
import { PieceLink } from "../viewer/PieceLink";
import type { caseLook } from "../caseLook";

// The pieces made for one client, one after another, each in a room of its own: the film stands at full height in its own
// backdrop colour, with what it's for beside it. The whole room plays it, in the viewer, with sound.
export function Pieces({ films }: { films: ReturnType<typeof caseLook>["films"] }) {
  const list = films.map((f) => f.piece);
  return (
    <ol className="case-rooms">
      {films.map(({ piece: p, use, color, pale }) => (
        <li key={p.id} className={`case-room group ${pale ? "day" : "night"}`} style={{ "--ink": color } as CSSProperties}>
          <h3 className="case-room-use">{use}</h3>
          <PieceLink p={p} list={list} className="case-room-film">
            <PieceArt p={p} sizes="(min-width: 900px) 40vw, 96vw" />
            {/* (PieceLink says the first word, "Play" or "View", to a screen reader) */}
            {p.kind === "video" ? (
              <span className="case-room-play">
                <span aria-hidden className="border-y-[6px] border-l-[10px] border-y-transparent border-l-current" />
                <span>
                  <span aria-hidden>Play</span> with sound<span className="sr-only">: {p.title}</span>
                </span>
              </span>
            ) : (
              // a post has words of its own down there, so its button is small enough to leave them free
              <span className="case-room-play case-room-look">
                <Maximize2 aria-hidden size={20} />
                <span className="sr-only">{p.title}</span>
              </span>
            )}
          </PieceLink>
          <div className="case-room-words">
            <p className="font-medium">{p.title}</p>
            <p className="tabular-nums opacity-75">{captionOf(p)}</p>
            <p className="mt-4 max-w-[34rem]">{p.about}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
