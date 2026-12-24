import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PieceActions } from "@/components/viewer/PieceActions";
import { PieceRow } from "@/components/viewer/PieceRow";
import { PieceStage } from "@/components/viewer/PieceStage";
import { PieceText } from "@/components/viewer/PieceText";
import { pieceById, pieces, similarTo } from "@/content/library";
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
  if (!p) return {};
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

export default async function PiecePage({ params }: PageProps<"/library/[id]">) {
  const p = pieceById((await params).id);
  if (!p) notFound();
  const more = similarTo(p);
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="night">
        <article className="piece mx-auto box-content max-w-7xl px-5 sm:px-10">
          <Link href="/#library" className="inline-flex min-h-11 items-center gap-2 text-base text-paper/75 transition-colors hover:text-paper">
            <ArrowLeft size={18} /> The Library
          </Link>
          <div className="piece-grid">
            <PieceStage p={p} />
            <div className="piece-words">
              <PieceText p={p} as="h1" />
              <PieceActions p={p} />
            </div>
          </div>
        </article>
        {more.length > 0 && (
          <section aria-labelledby="more" className="mx-auto box-content max-w-7xl border-t border-line px-5 py-16 sm:px-10 sm:py-24">
            <h2 id="more" className="font-display text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              More like this
            </h2>
            <PieceRow list={more} />
          </section>
        )}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
