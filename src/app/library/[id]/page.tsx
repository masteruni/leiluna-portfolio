import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { fitOf, shapeOf } from "@/components/pieceLook";
import { FromStudio } from "@/components/viewer/FromStudio";
import { PieceActions } from "@/components/viewer/PieceActions";
import { PieceRow } from "@/components/viewer/PieceRow";
import { PieceStage } from "@/components/viewer/PieceStage";
import { PieceAbout, PieceHead } from "@/components/viewer/PieceText";
import { addressOf, everything } from "@/components/library/view";
import { pieceById, pieces, similarTo, worksOf, type Piece } from "@/content/library";
import { site } from "@/content/site";

// Every piece in the Library has a page of its own, so one reel can be sent to someone. It's the address the viewer shows
// while it's open on that piece, and where that link leads anyone who opens it.

export function generateStaticParams() {
  return pieces.map((p) => ({ id: p.id }));
}

// Every page is finished at build time, so an address that isn't a piece answers with a real 404 (as on the case-study pages).
export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/library/[id]">): Promise<Metadata> {
  const p = pieceById((await params).id);
  if (!p) return { title: "Page not found" };
  const url = `/library/${p.id}`;
  return {
    title: p.title,
    description: p.about,
    alternates: { canonical: url },
    // (the preview image is made by ./opengraph-image.tsx)
    openGraph: { title: p.title, description: p.about, type: "article", url, siteName: site.name },
    twitter: { card: "summary_large_image", title: p.title, description: p.about },
    // Sample edits show other brands' products, so they're kept out of search results.
    ...(p.sample ? { robots: { index: false, follow: true } } : {}),
  };
}

// What goes under it: six upright pieces or four films, never both, and an even number: that always fills the rows, on
// every screen. Next to an upright piece upright ones, next to a film films, unless there are hardly any like it.
function moreLike(p: Piece) {
  const upright = (o: Piece) => shapeOf(o) <= 1;
  const all = similarTo(p, pieces.length);
  const same = all.filter((o) => upright(o) === upright(p));
  const list = same.length > 2 ? same : all.filter((o) => upright(o) !== upright(p));
  const fit = Math.min(list.length, upright(list[0] ?? p) ? 6 : 4);
  return list.slice(0, fit > 3 ? fit - (fit % 2) : fit);
}

export default async function PiecePage({ params }: PageProps<"/library/[id]">) {
  const p = pieceById((await params).id);
  if (!p) notFound();
  const more = moreLike(p);
  // Over the words on a wide screen, under them on a phone: one of the two shows (viewer.css), where the keyboard expects it.
  const back = (
    <Link href="/#library" className="piece-back">
      <ArrowLeft aria-hidden size={18} /> The Library
    </Link>
  );
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="night">
        {/* The first screen holds the piece, its name and "I want this style": for many this is the first page they see. */}
        <article {...fitOf(p)} className="piece viewer-fit">
          <PieceStage p={p} />
          <div className="piece-words">
            {back}
            <PieceHead p={p} as="h1" />
            <PieceActions p={p} />
            <div className="piece-more">
              <PieceAbout p={p} />
            </div>
            <FromStudio className="piece-from" />
            {back}
          </div>
        </article>
        {more.length > 0 && (
          <section aria-labelledby="more" className="piece-others">
            <h2 id="more" className="font-display text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              More like this
            </h2>
            <PieceRow list={more} />
            <Link href={addressOf({ ...everything, kind: worksOf(p)[0] })} className="viewer-story mt-6">
              See every piece like this <span aria-hidden>→</span>
            </Link>
          </section>
        )}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
