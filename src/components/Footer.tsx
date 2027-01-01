"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { profileLinks, site } from "@/content/site";
import { useAnchor, useToTop } from "@/lib/anchor";
import { track } from "@/lib/track";
import { Wordmark } from "./Wordmark";

const explore = [
  { href: "/#work", label: "Work" },
  { href: "/#library", label: "Library" },
  { href: "/#services", label: "Services" },
  { href: "/#founders", label: "Studio" },
  { href: "/hire", label: "For employers" },
  { href: "/#contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

// The year is read on the client only: a prerendered page may not read the clock (cacheComponents).
const noSubscribe = () => () => {};
const currentYear = () => new Date().getFullYear();
const noYear = () => null;

// The sign-off: the slogan, the few links left to need, and the studio's name across the full width.
export function Footer() {
  const anchor = useAnchor();
  const toTop = useToTop();
  const year = useSyncExternalStore(noSubscribe, currentYear, noYear);
  return (
    <footer className="close-footer night relative z-10 px-5 sm:px-10">
      <div className="close-footer-top mx-auto max-w-7xl">
        <div>
          <p className="serif text-[1.75rem] leading-[1.1] md:text-[2.25rem]">{site.headline.join(" ")}</p>
          <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-paper/65">{site.description}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="close-footer-links">
            {explore.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={(e) => {
                    if (l.href === "/hire") track("Hiring", { from: "footer" });
                    anchor(e);
                  }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {profileLinks.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label} <span aria-hidden>↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <button type="button" onClick={toTop}>
                Back to top <span aria-hidden>↑</span>
              </button>
            </li>
          </ul>
          <a href={`mailto:${site.email}`} onClick={() => track("Email clicked", { from: "footer" })} className="close-footer-mail">
            {site.email}
          </a>
        </nav>
      </div>

      <Wordmark title={site.name} className="close-wordmark mx-auto block h-auto w-full max-w-7xl select-none" />

      <p className="mx-auto max-w-7xl py-6 text-[0.8125rem] leading-relaxed text-paper/65">
        © {year ? `${year} ` : ""}
        {site.name}. All work shown is protected and may not be downloaded or reused without permission.
      </p>
    </footer>
  );
}
