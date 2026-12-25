import Image from "next/image";
import type { ReactNode } from "react";
import type { GalleryPiece, Picture, Project } from "@/content/projects";
import { clientPieces } from "@/content/recent";
import { keepNumbers } from "../caseLook";
import { PieceArt } from "../PieceArt";
import { captionOf } from "../pieceLook";
import { Reveal } from "../Reveal";
import { PieceLink } from "../viewer/PieceLink";
import { PlayMark } from "./PlayMark";
import { ReelList } from "./ReelList";

// What was made for the client's page, side by side at one height, each with its caption: the best reels as a list beside
// the page's artwork, or a film and two stills from it (`data-three`).
export function Screens({ pictures, reels }: { pictures: NonNullable<Project["gallery"]>; reels?: Project["reels"] }) {
  const three = pictures.length > 2;
  // how wide each is shown (work.css): two columns, or three, from a tablet or a phone on its side
  const across = three ? 30 : 54;
  const sizes = `(min-width: 768px) min(${across}vw, ${three ? 26 : 46}rem), (min-width: 640px) and (max-height: 480px) ${across}vw, 100vw`;
  return (
    <div className="case-screens" data-three={three || undefined}>
      {reels && (
        <Shown caption={reels.caption}>
          <ReelList reels={reels.top} />
        </Shown>
      )}
      {pictures.map((g) => ("piece" in g ? <Film key={g.piece} g={g} sizes={sizes} /> : <Still key={g.src} g={g} sizes={sizes} />))}
    </div>
  );
}

function Shown({ caption, more, children }: { caption: string; more?: string; children: ReactNode }) {
  return (
    <Reveal>
      <figure>
        {children}
        <figcaption>
          {keepNumbers(caption)}
          {more && <span className="block tabular-nums"> {more}</span>}
        </figcaption>
      </figure>
    </Reveal>
  );
}

function Still({ g: { src, alt, caption }, sizes }: { g: Picture; sizes: string }) {
  return (
    <Shown caption={caption}>
      <div className="case-screen case-art">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </Shown>
  );
}

// A film is never cropped, as its words reach from edge to edge: it stands whole in its tile. The whole tile plays it, in the
// viewer, with sound.
function Film({ g, sizes }: { g: GalleryPiece; sizes: string }) {
  const p = clientPieces.find((c) => c.id === g.piece);
  if (!p) return null; // (it has left recent.ts)
  return (
    <Shown caption={g.caption} more={captionOf(p)}>
      <PieceLink p={p} list={[p]} className="case-screen case-film group">
        <PieceArt p={p} sizes={sizes} />
        <PlayMark p={p} />
      </PieceLink>
    </Shown>
  );
}
