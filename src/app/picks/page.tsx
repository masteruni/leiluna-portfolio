import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { countOf } from "@/components/pieceLook";
import { PicksList } from "@/components/viewer/PicksList";
import { piecesFrom } from "@/content/library";
import { site } from "@/content/site";
import { LIMITS } from "@/lib/validate";

type Props = Pick<PageProps<"/picks">, "searchParams">;

// The address says what's on the page, so the page is made when it's asked for, in one piece. (Streamed into a <Suspense>
// the list would need JavaScript to appear, and this is a page people send each other.)
export const instant = false;

// A shortlist: /picks?p=<id>,<id> shows those Library pieces on one page, to send to a colleague or a client. /picks alone
// shows the ones this visitor saved. Only ids of real pieces count, so nothing else from the address is ever shown.
async function listFrom(searchParams: Props["searchParams"]) {
  const { p } = await searchParams;
  return piecesFrom(typeof p === "string" ? p.split(",") : []).slice(0, LIMITS.pieces);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const list = await listFrom(searchParams);
  const rest = { robots: { index: false, follow: true }, alternates: { canonical: null } };
  if (!list.length) return { title: "Your picks", description: "The pieces you saved in the Library.", ...rest };
  // What a message or an email shows of the link: often the first thing someone sees of us.
  const title = `${countOf(list)} picked for you`;
  const description = `From ${site.name}, a two-person social media and video studio.`;
  const images = [{ url: `/picks/card?p=${list.map((p) => p.id).join(",")}`, width: 1200, height: 630, alt: list.map((p) => p.title).join(", ") }];
  return { title, description, openGraph: { title, description, images, type: "website", siteName: site.name }, twitter: { card: "summary_large_image", title, description, images }, ...rest };
}

export default async function PicksPage({ searchParams }: Props) {
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="night">
        <section className="picks">
          <PicksList shared={await listFrom(searchParams)} />
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
