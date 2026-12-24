import type { ImageResponse } from "next/og";
import sharp from "sharp";

// The cards people see when a link is shared are drawn as PNG, which makes one with photos on it weigh 500 to 800 KB, and
// WhatsApp leaves out a picture of more than 600. As a JPEG the same card is around 100 KB.
export const contentType = "image/jpeg";

export async function asJpeg(card: ImageResponse) {
  const jpeg = await sharp(await card.arrayBuffer()).jpeg({ quality: 88, chromaSubsampling: "4:4:4" }).toBuffer();
  const headers = new Headers(card.headers); // (how long it may be kept, from Next)
  headers.set("content-type", contentType);
  return new Response(new Uint8Array(jpeg), { headers });
}
