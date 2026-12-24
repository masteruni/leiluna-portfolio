import Image from "next/image";
import type { Picture } from "@/content/projects";
import { keepNumbers } from "../caseLook";
import { Reveal } from "../Reveal";
import { Lens } from "../ui/lens";

// The client's own page and the artwork made for it, each with a caption. The page carries the proof in its small print:
// with a mouse, a magnifying glass follows the pointer so it can be read, showing a sharper copy that's fetched the first
// time it's used. Artwork is cropped to fill the space beside it.
export function Screens({ pictures, page }: { pictures: Picture[]; page?: string }) {
  return (
    <div className="case-screens">
      {pictures.map(({ src, alt, caption }) => (
        <Reveal key={src}>
          <figure>
            {src === page ? (
              <Lens className="case-screen" magnified={<Image src={src} alt="" width={941} height={1672} sizes="(min-width: 1024px) 66vw, 100vw" className="block h-auto w-full" />}>
                <Image src={src} alt={alt} width={941} height={1672} sizes="(min-width: 768px) min(38vw, 30rem), 100vw" className="block h-auto w-full" />
              </Lens>
            ) : (
              <div className="case-screen">
                <Image src={src} alt={alt} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
              </div>
            )}
            <figcaption>{keepNumbers(caption)}</figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}
