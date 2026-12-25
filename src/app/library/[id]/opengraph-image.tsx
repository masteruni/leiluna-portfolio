import { ImageResponse } from "next/og";
import { factOf, shapeOf } from "@/components/pieceLook";
import { pieceById, pieces } from "@/content/library";
import { ogFonts } from "../../og-fonts";
import { asJpeg } from "../../og-jpeg";
import { INK, MUTED, Name, PAPER, PINK, size, stillFor } from "../og";

// The preview card shown when a piece's link is shared: its title, what it is, and its picture at its own shape.
export const alt = "A piece from the Leiluna Studio Library";
export { size };
export { contentType } from "../../og-jpeg";

export function generateStaticParams() {
  return pieces.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const p = pieceById((await params).id);
  if (!p) return asJpeg(new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", background: INK }} />, size));
  const [img, fonts] = await Promise.all([stillFor(p.id), ogFonts()]);
  const shape = shapeOf(p);
  const w = Math.min(560, 518 * shape);
  // (a film leaves the words less room)
  const words = (p.title.length > 44 ? 56 : p.title.length > 26 ? 68 : 84) * (shape > 1 ? 0.76 : 1);
  const kind = p.sample ? "Sample edit" : p.style;
  const facts = p.client ? `Made for ${p.client}` : factOf(p);
  const card = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "56px 72px", background: INK, color: PAPER, fontFamily: "Outfit" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 518, width: img ? 1056 - w - 64 : 1056 }}>
          <Name />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, color: PINK }}>{kind}</div>
            <div style={{ display: "flex", fontSize: words, fontWeight: 800, lineHeight: 1, letterSpacing: words * -0.035, textWrap: "balance", marginTop: 16 }}>{p.title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{facts === kind ? "" : facts}</div>
        </div>
        {img && <img src={img} alt="" width={Math.round(w)} height={Math.round(w / shape)} style={{ borderRadius: 24, objectFit: "cover", objectPosition: "top" }} />}
      </div>
    ),
    { ...size, fonts },
  );
  return asJpeg(card);
}
