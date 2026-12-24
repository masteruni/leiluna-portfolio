import { readFile } from "node:fs/promises";
import { join } from "node:path";

// What the preview cards of a piece and of a shortlist share: the size, the colors, our name, and the pictures.
export const size = { width: 1200, height: 630 };
export const INK = "#050506";
export const PAPER = "#f6f2ef";
export const MUTED = "#a39ca8";
export const PINK = "#ea6a8e";

// A small JPEG copy of a piece's still, in src/app/og-library/<id>.jpg (the image renderer can't read WebP, and reading
// from public/ would pull every video into the server bundle). A piece without a copy gets a card without its picture.
export async function stillFor(id: string) {
  try {
    const jpeg = await readFile(join(process.cwd(), "src/app/og-library", `${id}.jpg`));
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export const Name = () => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 10, fontSize: 34, fontWeight: 800, letterSpacing: -1.4 }}>
    leiluna
    <span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontWeight: 400, fontSize: 36, letterSpacing: 0, color: "#c9c3c6" }}>studio</span>
  </div>
);
