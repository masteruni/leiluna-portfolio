import { Contact } from "@/components/Contact";
import { Dusk } from "@/components/Dusk";
import { Footer } from "@/components/Footer";
import { Colophon } from "@/components/hire/Colophon";
import { Opening } from "@/components/hire/Opening";
import { People } from "@/components/hire/People";
import { ProfileData } from "@/components/hire/ProfileData";
import { Roles } from "@/components/hire/Roles";
import { Nav } from "@/components/Nav";
import { jobHeadline, nameOf, overview } from "@/content/hire";
import { founders } from "@/content/site";
import { describe } from "./describe";

const title = nameOf(overview);
export const metadata = describe({ title, description: overview.search, path: "/hire" });

export default function HirePage() {
  return (
    <>
      <Nav start="over-night" />
      <main id="main">
        <article className="hire">
          <Opening ask={overview.ask} answer={overview.answer} intro={overview.intro} people={founders} />
          <Roles />
          <People />
          <Colophon path="/hire" />
          <ProfileData title={title} path="/hire" people={founders} />
        </article>
        <Dusk tuck />
        <Contact headline={jobHeadline} />
      </main>
      <Footer />
    </>
  );
}
