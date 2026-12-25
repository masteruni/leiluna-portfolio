import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { Dusk } from "@/components/Dusk";
import { Footer } from "@/components/Footer";
import { Colophon } from "@/components/hire/Colophon";
import { Cv } from "@/components/hire/Cv";
import { Opening } from "@/components/hire/Opening";
import { ProfileData } from "@/components/hire/ProfileData";
import { Proof } from "@/components/hire/Proof";
import { Nav } from "@/components/Nav";
import { answerOf, getRole, hrefOf, jobHeadline, nameOf, roles } from "@/content/hire";
import { describe } from "../describe";

// One finished page per role, so opening one waits for the whole page and an address that isn't a role gets a real 404. The
// links to it fetch it ahead of the click.
export function generateStaticParams() {
  return roles.map((r) => ({ role: r.id }));
}
export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/hire/[role]">): Promise<Metadata> {
  const { role } = await params;
  const r = getRole(role);
  return r ? describe({ title: nameOf({ ask: r.ask, answer: answerOf(r) }), description: r.search, path: hrefOf(r) }) : { title: "Page not found" };
}

export default async function RolePage({ params }: PageProps<"/hire/[role]">) {
  const { role } = await params;
  const r = getRole(role);
  if (!r) notFound();
  const answer = answerOf(r);
  return (
    <>
      <Nav start="over-night" />
      <main id="main">
        <article className="hire">
          <Opening ask={r.ask} answer={answer} intro={r.intro} people={[r.founder]} role={r} />
          <Proof role={r} />
          <Cv role={r} />
          <Colophon path={hrefOf(r)} />
          <ProfileData title={nameOf({ ask: r.ask, answer })} path={hrefOf(r)} people={[r.founder]} />
        </article>
        <Dusk tuck />
        <Contact headline={jobHeadline} />
      </main>
      <Footer />
    </>
  );
}
