import { ImageResponse } from "next/og";
import { countOf, shapeOf, videoOf } from "@/components/pieceLook";
import { fitRows, inRows, LARGE } from "@/components/viewer/fitRows";
import { piecesFrom } from "@/content/library";
import { LIMITS } from "@/lib/validate";
import { INK, MUTED, Name, PAPER, size, stillFor } from "../../library/og";
import { ogFonts } from "../../og-fonts";
import { asJpeg } from "../../og-jpeg";

// The preview card shown when a shortlist is shared: how many pieces, and the pieces themselves, laid out as on the page
// and running off the foot of the card. /picks/card?p=<id>,<id>
const WALL = 592; // how wide the pictures are together
const GAP = 16;

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("p") ?? "";
  const list = piecesFrom(ids.split(",")).slice(0, LIMITS.pieces);
  const wall = inRows(list, shapeOf, LARGE);
  const places = fitRows(wall.map(shapeOf), LARGE);
  // (six pictures always reach the foot of the card)
  const pictures = await Promise.all(
    wall.slice(0, 6).map(async (p, i) => {
      const width = Math.floor((WALL - places[i].gaps * GAP) * places[i].share);
      return { id: p.id, src: await stillFor(p.id), width, height: Math.round(width / shapeOf(p)) };
    }),
  );
  const card = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "space-between", padding: "56px 72px 0", overflow: "hidden", background: INK, color: PAPER, fontFamily: "Outfit" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 416, height: 518 }}>
          <Name />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, fontWeight: 800, lineHeight: 0.98, letterSpacing: -3.6 }}>
            {[countOf(list), "picked", "for you"].map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{videoOf(list)}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", alignContent: "flex-start", gap: GAP, width: WALL }}>
          {pictures.map(
            (o) =>
              // eslint-disable-next-line @next/next/no-img-element -- drawn into the card, not shown on a page
              o.src && <img key={o.id} src={o.src} alt="" width={o.width} height={o.height} style={{ borderRadius: 24, objectFit: "cover", objectPosition: "top" }} />,
          )}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
  return asJpeg(card);
}
