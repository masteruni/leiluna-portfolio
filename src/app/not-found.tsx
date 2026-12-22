import { MoonRise } from "@/components/MoonRise";
import { Nav } from "@/components/Nav";
import { Starfield } from "@/components/Starfield";
import { buttonClass } from "@/components/ui";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="close-lost night">
        <Starfield />
        <div className="relative z-10">
          <p className="text-base text-accent">Error 404: lost in space</p>
          <h1 className="close-headline font-display font-bold">
            This page
            <br />
            left orbit.
          </h1>
        </div>
        {/* the same moon as the end of the homepage, with the way back standing on it */}
        <div className="close-lost-moon">
          <MoonRise />
          <Link href="/" className={buttonClass("solid", "lg", "close-lost-button relative z-10")}>
            Back to the studio
          </Link>
        </div>
      </main>
    </>
  );
}
