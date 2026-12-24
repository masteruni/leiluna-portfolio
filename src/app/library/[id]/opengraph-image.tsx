import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { factOf, shapeOf } from "@/components/pieceLook";
import { pieceById, pieces } from "@/content/library";
import { ogFonts } from "../../og-fonts";

// The preview card shown when a piece's link is shared: its title, what it is, and its picture at its own shape.
export const alt = "A piece from the Leiluna Studio Library";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#050506";
const PAPER = "#f6f2ef";
const MUTED = "#a39ca8";
const PINK = "#ea6a8e";

export function generateStaticParams() {
  return pieces.map((p) => ({ id: p.id }));
}

// A small JPEG copy of the piece's still, in src/app/og-library/<id>.jpg (the image renderer can't read WebP, and reading
// from public/ would pull every video into the server bundle). A piece without a copy gets a card without a picture.
async function cover(id: string) {
  try {
    const jpeg = await readFile(join(process.cwd(), "src/app/og-library", `${id}.jpg`));
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const p = pieceById((await params).id);
  if (!p) return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", background: INK }} />, size);
  const [img, fonts] = await Promise.all([cover(p.id), ogFonts()]);
  const shape = shapeOf(p);
  const w = Math.min(560, 518 * shape);
  const words = p.title.length > 44 ? 56 : p.title.length > 26 ? 68 : 84;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "56px 72px", background: INK, color: PAPER, fontFamily: "Outfit" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 518, width: img ? 1056 - w - 64 : 1056 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, fontSize: 34, fontWeight: 800, letterSpacing: -1.4 }}>
            leiluna
            <span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontWeight: 400, fontSize: 36, letterSpacing: 0, color: "#c9c3c6" }}>studio</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, color: PINK }}>{p.sample ? "Sample edit" : p.style}</div>
            <div style={{ display: "flex", fontSize: words, fontWeight: 800, lineHeight: 1, letterSpacing: words * -0.035, marginTop: 16 }}>{p.title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{p.client ? `Made for ${p.client}` : factOf(p)}</div>
        </div>
        {img && <img src={img} alt="" width={Math.round(w)} height={Math.round(w / shape)} style={{ borderRadius: 24, objectFit: "cover", objectPosition: "top" }} />}
      </div>
    ),
    { ...size, fonts },
  );
}
