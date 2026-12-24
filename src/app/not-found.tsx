import type { Metadata } from "next";
import Link from "next/link";
import { MoonRise } from "@/components/MoonRise";
import { Nav } from "@/components/Nav";
import { Starfield } from "@/components/Starfield";
import { buttonClass } from "@/components/ui";

// (without a canonical address: this page stands in for every address that doesn't exist)
export const metadata: Metadata = {
  title: "Page not found",
  alternates: { canonical: null },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Nav start="over-night" />
      <main id="main" className="close-lost night">
        <Starfield />
        <div className="relative z-10">
          <p className="text-base text-accent">Error 404</p>
          <h1 className="close-headline font-display font-bold">
            This page
            <br />
            left orbit.
          </h1>
          <p className="close-lost-line">The link is old or mistyped.</p>
        </div>
        {/* the same moon as the end of the homepage, with the way back standing on it */}
        <div className="close-lost-moon">
          <MoonRise />
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={buttonClass("solid", "lg", "close-lost-button")}>
              Back to the studio
            </Link>
            <Link href="/#library" className={buttonClass("outline", "lg", "close-lost-button bg-ink")}>
              Browse the Library
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
