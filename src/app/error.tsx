"use client";

import Link from "next/link";
import { useEffect } from "react";
import { MoonRise } from "@/components/MoonRise";
import { buttonClass } from "@/components/ui";

// Shown if a page throws at runtime. Same tone and same moon as the 404: calm, on-brand, with a way back.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="close-lost night">
      <div className="relative z-10">
        <p className="text-base text-accent">Something slipped out of orbit</p>
        <h1 className="close-headline font-display font-bold">
          That didn’t
          <br />
          load right.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-paper/75">Nothing you did. Try again, or head back to the studio.</p>
      </div>
      <div className="close-lost-moon">
        <MoonRise />
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className={buttonClass("solid", "lg", "close-lost-button")}>
            Try again
          </button>
          <Link href="/" className={buttonClass("outline", "lg", "close-lost-button bg-ink")}>
            Back to the studio
          </Link>
        </div>
        {error.digest && <p className="relative z-10 mt-8 text-sm text-paper/70">Ref {error.digest}</p>}
      </div>
    </main>
  );
}
