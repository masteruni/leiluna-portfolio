import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { INK, Name, PAPER, PINK, size } from "../library/og";
import { ogFonts } from "../og-fonts";
import { asJpeg } from "../og-jpeg";

// The preview card of the pages for employers (WhatsApp, LinkedIn, an email): their first screen in small. The person in
// front of the moon is a finished JPEG, src/app/og-hire/<who>.jpg (the image renderer can't read the site's WebP photos),
// and the question, its answer and our name are set on it.
export async function hireCard({ who, ask, answer }: { who: string; ask: string[]; answer: string[] }) {
  const [photo, fonts] = await Promise.all([readFile(join(process.cwd(), "src/app/og-hire", `${who}.jpg`)), ogFonts()]);
  const longest = Math.max(...ask.map((line) => line.length));
  const fontSize = longest > 13 ? 76 : longest > 8 ? 96 : 118;
  return asJpeg(
    new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, color: PAPER, fontFamily: "Outfit" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the card, not shown on a page */}
          <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} alt="" {...size} style={{ position: "absolute", left: 0, top: 0 }} />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 0 104px 60px" }}>
            <Name />
            <div style={{ display: "flex", flexDirection: "column", fontSize, fontWeight: 800, lineHeight: 0.98, letterSpacing: -fontSize * 0.04 }}>
              {ask.map((line) => (
                <div key={line} style={{ display: "flex", whiteSpace: "nowrap" }}>
                  {line}
                </div>
              ))}
              <div style={{ display: "flex", flexDirection: "column", marginTop: fontSize * 0.12, fontFamily: "Instrument Serif", fontStyle: "italic", fontWeight: 400, fontSize: fontSize * 1.16, lineHeight: 0.9, letterSpacing: -fontSize * 0.02, color: PINK }}>
                {answer.map((line) => (
                  <div key={line} style={{ display: "flex", whiteSpace: "nowrap" }}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
      { ...size, fonts },
    ),
  );
}
