import type { CSSProperties } from "react";
import { captionOf, shapeOf } from "../pieceLook";
import { PieceArt } from "../PieceArt";
import { PieceLink } from "../viewer/PieceLink";
import type { caseLook } from "../caseLook";
import { PlayMark } from "./PlayMark";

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
            <PieceArt p={p} sizes={`(min-width: 640px) min(${Math.round(shapeOf(p) * 90)}vh, ${Math.round(shapeOf(p) * 80)}vw), 96vw`} />
            <PlayMark p={p} />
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
