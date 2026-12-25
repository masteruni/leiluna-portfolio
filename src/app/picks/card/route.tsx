import { ImageResponse } from "next/og";
import { countOf, shapeOf, videoOf } from "@/components/pieceLook";
import { fitRows, inRows, LARGE } from "@/components/viewer/fitRows";
import { INK, MUTED, Name, PAPER, size, stillFor } from "../../library/og";
import { ogFonts } from "../../og-fonts";
import { asJpeg } from "../../og-jpeg";
import { listFrom } from "../listFrom";

// The preview card shown when a shortlist is shared: how many pieces, and the pieces themselves, laid out as on the page
// and running off the foot of the card. /picks/card?p=<id>,<id>
const WALL = 592; // how wide the pictures are together
const GAP = 16;
const WIDE = 1056; // the same, below the words
const ROW = 607; // and how tall they get there: three upright ones just fill the width
const SEEN = 400; // of which this much is drawn, down to just past the foot of the card

export async function GET(request: Request) {
  const list = listFrom(new URL(request.url).searchParams.getAll("p"));
  const wall = inRows(list, shapeOf, LARGE);
  const places = fitRows(wall.map(shapeOf), LARGE);
  let sizes = places.map(({ share, gaps }, i) => {
    const width = Math.floor((WALL - gaps * GAP) * share);
    return { width, height: Math.round(width / shapeOf(wall[i])) };
  });
  // Two or three pieces may come out as one low row, with half of the card left empty under it. They go below the words
  // then, over the full width.
  const under = list.length > 1 && sizes.reduce((all, o) => all + o.width * o.height, 0) / WALL < 350;
  if (under) {
    const height = Math.min(ROW, (WIDE - (wall.length - 1) * GAP) / wall.reduce((all, p) => all + shapeOf(p), 0));
    sizes = wall.map((p) => ({ width: Math.floor(height * shapeOf(p)), height: Math.min(Math.round(height), SEEN) }));
  }
  // (six pictures always reach the foot of the card)
  const pictures = await Promise.all(wall.slice(0, 6).map(async (p, i) => ({ id: p.id, film: p.kind === "video", src: await stillFor(p.id), ...sizes[i] })));
  // (a reel has its words and faces some way down, a graphic starts at its top)
  const work = pictures.map(
    (o) =>
      // eslint-disable-next-line @next/next/no-img-element -- drawn into the card, not shown on a page
      o.src && <img key={o.id} src={o.src} alt="" width={o.width} height={o.height} style={{ borderRadius: 24, objectFit: "cover", objectPosition: o.film && under ? "50% 32%" : "top" }} />,
  );
  const base = { width: "100%", height: "100%", display: "flex", justifyContent: "space-between", padding: "56px 72px 0", overflow: "hidden", background: INK, color: PAPER, fontFamily: "Outfit" } as const;
  const words = { display: "flex", fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.0375em" } as const;
  const video = <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{videoOf(list)}</div>;
  const card = new ImageResponse(
    under ? (
      <div style={{ ...base, flexDirection: "column", justifyContent: "flex-start" }}>
        <div style={{ display: "flex", flexShrink: 0, justifyContent: "space-between", alignItems: "center" }}>
          <Name />
          {video}
        </div>
        <div style={{ ...words, flexShrink: 0, fontSize: 92, marginTop: 28 }}>{countOf(list)} picked for you</div>
        <div style={{ display: "flex", flexShrink: 0, gap: GAP, marginTop: 40 }}>{work}</div>
      </div>
    ) : (
      <div style={base}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 416, height: 518 }}>
          <Name />
          <div style={{ ...words, flexDirection: "column", fontSize: 96 }}>
            {[countOf(list), "picked", "for you"].map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
          {video}
        </div>
        {/* (a wide piece on its own stands beside the words, at half the height of the card) */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", alignContent: list.length === 1 && shapeOf(list[0]) > 1 ? "center" : "flex-start", gap: GAP, width: WALL, height: 518 }}>{work}</div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
  return asJpeg(card);
}
