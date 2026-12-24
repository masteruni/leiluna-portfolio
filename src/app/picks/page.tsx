import type { Metadata } from "next";
import { Suspense } from "react";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PicksList } from "@/components/viewer/PicksList";
import { piecesFrom } from "@/content/library";
import { LIMITS } from "@/lib/validate";

// A shortlist: /picks?p=<id>,<id> shows those Library pieces on one page, to send to a colleague or a client. /picks alone
// shows the ones this visitor saved. Only ids of real pieces count, so nothing else from the address is ever shown.
export const metadata: Metadata = {
  title: "A shortlist from the Library",
  description: "A few pieces from Leiluna Studio's Library, picked to look at together.",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

async function Shortlist({ searchParams }: Pick<PageProps<"/picks">, "searchParams">) {
  const { p } = await searchParams;
  const ids = typeof p === "string" ? p.split(",") : [];
  return <PicksList shared={piecesFrom(ids).slice(0, LIMITS.pieces)} />;
}

export default function PicksPage({ searchParams }: PageProps<"/picks">) {
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="night">
        <Suspense fallback={<div className="min-h-svh" />}>
          <Shortlist searchParams={searchParams} />
        </Suspense>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
