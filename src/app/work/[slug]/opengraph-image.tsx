import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { caseLook, titleLines } from "@/components/caseLook";
import { getProject, projects } from "@/content/projects";
import { ogFonts } from "../../og-fonts";
import { asJpeg } from "../../og-jpeg";

// The preview card shown when a case study is shared (WhatsApp, LinkedIn, iMessage, Slack…): the opening of its page in
// small. The client's own colour, the result as the headline, the numbers (or what was made) and the client's own screen.
export const alt = "Leiluna Studio case study";
export const size = { width: 1200, height: 630 };
export { contentType } from "../../og-jpeg";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

// The picture on the card: a small JPEG copy kept in src/app/og-covers/<slug>.jpg (the image renderer can't read
// the site's WebP covers, and reading from public/ would pull every video into the server bundle). Null when a
// project has no copy yet; the card then simply leaves it out.
async function cover(slug: string) {
  try {
    const jpeg = await readFile(join(process.cwd(), "src/app/og-covers", `${slug}.jpg`));
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

// Mixes a colour into near-black (the renderer has no color-mix): the scene's dark background, from the client's own.
const dim = (hex: string, share: number) =>
  `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * share + [3, 3, 9][n] * (1 - share))).join(" ")})`;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return asJpeg(new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", background: "#050506" }} />, size));
  const { over, films } = caseLook(p);
  const [bright, dark] = p.palette;
  const [img, fonts] = await Promise.all([cover(p.slug), ogFonts()]);
  const day = over === "over-day";

  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: day ? bright : dim(dark, films.length ? 0.6 : 0.34),
          color: day ? "#04070d" : "#f6f2ef",
          overflow: "hidden",
          fontFamily: "Outfit",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 0 56px 64px", width: img ? 740 : 1136 }}>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: -0.3 }}>{`Leiluna Studio for ${p.client}`}</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 98, fontWeight: 800, lineHeight: 0.96, letterSpacing: -4.5 }}>
            {titleLines(p.title).map((line) => (
              <div key={line} style={{ display: "flex", whiteSpace: "nowrap" }}>
                {line}
              </div>
            ))}
          </div>
          {p.metrics ? (
            <div style={{ display: "flex", gap: 46 }}>
              {p.metrics.slice(0, 3).map((m) => (
                <div key={m.label} style={{ display: "flex", flexDirection: "column", maxWidth: 190 }}>
                  <div style={{ display: "flex", fontSize: 60, fontWeight: 800, lineHeight: 1, letterSpacing: -2.4 }}>{m.value}</div>
                  <div style={{ display: "flex", fontSize: 22, lineHeight: 1.25, marginTop: 8 }}>{m.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 28, lineHeight: 1.4, maxWidth: 620 }}>
              {/* one running line, so only the first word keeps its capital ("UGC" keeps its own) */}
              {p.deliverables.map((d, i) => (i && !/^[A-Z]{2}/.test(d) ? d.charAt(0).toLowerCase() + d.slice(1) : d)).join(", ")}
            </div>
          )}
        </div>
        {img && (
          <div style={{ position: "absolute", right: 56, top: 56, width: 380, height: 709, display: "flex", borderRadius: 36, overflow: "hidden", border: `2px solid ${day ? "#04070d22" : "#f6f2ef26"}` }}>
            <img src={img} alt="" width={380} height={709} style={{ objectFit: "cover", objectPosition: "top" }} />
          </div>
        )}
      </div>
    ),
    { ...size, fonts },
  );
  return asJpeg(card);
}
