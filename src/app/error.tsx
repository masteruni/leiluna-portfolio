"use client";

import Link from "next/link";
import { useEffect } from "react";
import { MoonRise } from "@/components/MoonRise";
import { buttonClass } from "@/components/ui";

// Shown if a page throws at runtime. Same tone and same moon as the 404: calm, on-brand, with a way back. "Try again"
// fetches and draws the page anew; whatever was typed in the brief is still there (lib/brief.ts).
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  // (names this error in the server's log)
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : "";

  return (
    <main id="main" className="close-lost night">
      <div className="relative z-10">
        <p className="text-base text-accent">Something went wrong</p>
        <h1 className="close-headline font-display font-bold">
          That didn’t
          <br />
          load right.
        </h1>
        <p className="close-lost-line">Nothing you did. Try again, or head back to the studio.</p>
      </div>
      <div className="close-lost-moon">
        <MoonRise />
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={retry} className={buttonClass("solid", "lg", "close-lost-button")}>
            Try again
          </button>
          <Link href="/" className={buttonClass("outline", "lg", "close-lost-button bg-ink")}>
            Back to the studio
          </Link>
        </div>
        {digest && <p className="relative z-10 mt-8 text-sm text-paper/70">Ref {digest}</p>}
      </div>
    </main>
  );
}
