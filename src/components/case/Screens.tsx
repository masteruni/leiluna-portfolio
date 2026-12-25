import Image from "next/image";
import type { ReactNode } from "react";
import type { GalleryPiece, Picture, Project } from "@/content/projects";
import { clientPieces } from "@/content/recent";
import { keepNumbers } from "../caseLook";
import { PieceArt } from "../PieceArt";
import { captionOf } from "../pieceLook";
import { Reveal } from "../Reveal";
import { Lens } from "../ui/lens";
import { PieceLink } from "../viewer/PieceLink";
import { PlayMark } from "./PlayMark";

// how wide the page is shown, and a film beside it (work.css: two columns, from a tablet or a phone on its side)
const sizes = "(min-width: 768px) min(38vw, 33rem), (min-width: 640px) and (max-height: 480px) 38vw, 100vw";

// The client's page and something we made for it, side by side at one height, each with its caption.
export function Screens({ pictures, page }: { pictures: NonNullable<Project["gallery"]>; page?: string }) {
  return (
    <div className="case-screens">
      {pictures.map((g) => ("piece" in g ? <Film key={g.piece} g={g} /> : <Still key={g.src} g={g} isPage={g.src === page} />))}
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

// The picture of the page carries its numbers in small print: with a mouse, a magnifying glass follows the pointer so they
// can be read, showing a sharper copy that's fetched the first time it's used. Artwork is cropped to fill the space beside it.
function Still({ g: { src, alt, caption }, isPage }: { g: Picture; isPage: boolean }) {
  return (
    <Shown caption={caption}>
      {isPage ? (
        <Lens className="case-screen" magnified={<Image src={src} alt="" width={941} height={1672} sizes="(min-width: 1024px) 66vw, 100vw" className="block h-auto w-full" />}>
          <Image src={src} alt={alt} width={941} height={1672} sizes={sizes} className="block h-auto w-full" />
        </Lens>
      ) : (
        <div className="case-screen case-art">
          <Image src={src} alt={alt} fill sizes="(min-width: 768px) min(54vw, 46rem), (min-width: 640px) and (max-height: 480px) 54vw, 100vw" className="object-cover" />
        </div>
      )}
    </Shown>
  );
}

// A film is never cropped, as its words reach from edge to edge: it stands whole in the middle, and its own backdrop goes on
// to either side. The whole tile plays it, in the viewer, with sound.
function Film({ g }: { g: GalleryPiece }) {
  const p = clientPieces.find((c) => c.id === g.piece);
  if (!p) return null; // (it has left recent.ts)
  return (
    <Shown caption={g.caption} more={captionOf(p)}>
      <PieceLink p={p} list={[p]} className="case-screen case-film group" style={{ background: g.backdrop }}>
        <PieceArt p={p} sizes={sizes} />
        <PlayMark p={p} />
      </PieceLink>
    </Shown>
  );
}
