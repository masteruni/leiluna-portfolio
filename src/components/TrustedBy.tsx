"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { projects } from "@/content/projects";
import { clientPieces } from "@/content/recent";
import { clients } from "@/content/site";
import { useAnchor } from "@/lib/anchor";

// "Trusted by": the brands and people we've worked with. Their logos are shown as one-colour marks (small white pictures
// with nothing behind them, in /public/clients/marks, used as a mask so CSS sets the colour). A person has a portrait in a
// ring instead, and someone without either signs with their name. Each leads to what we made for them. Driven by `clients`
// in src/content/site.ts. (Worded as "Trusted by", never "now working with": the site doesn't say which clients are
// current.) The names are given once, plainly, for screen readers; the drifting copies are hidden from them.
type Client = (typeof clients)[number];

// Their story if there is one, else a piece made for them.
const proofOf = (c: Client) => {
  const story = projects.find((p) => p.client === c.name);
  const piece = c.piece ?? clientPieces.find((p) => p.client === c.name)?.id;
  return story ? `/work/${story.slug}` : piece ? `/library/${piece}` : "/#work";
};

// The client's logo as a one-colour mark, or a person's portrait, its ring, in the current text colour.
function Mark({ c }: { c: Client }) {
  if (c.photo) return <span className="trusted-mark trusted-photo block shrink-0" style={{ backgroundImage: `url(${c.photo})` }} />;
  if (!c.mark) return null;
  const mask = `url(${c.mark}) center / contain no-repeat`;
  return <span className="trusted-mark block shrink-0 bg-current" style={{ mask, WebkitMask: mask }} />;
}

// A row that drifts sideways and loops: the list four times over, moved by half, so there's no seam. Standing still
// (motion paused or reduced) it would be cut off at the edges, so then the list is there once, whole and centred, and the
// second row stays away.
function Row({ list, back = false }: { list: Client[]; back?: boolean }) {
  const anchor = useAnchor();
  return (
    <div className={`trusted-drift flex w-max motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center ${back ? "trusted-drift-back motion-reduce:hidden" : ""}`}>
      {[0, 1, 2, 3].map((copy) =>
        list.map((c) => (
          <Link
            key={`${c.name}-${copy}`}
            href={proofOf(c)}
            onClick={anchor}
            tabIndex={-1}
            className={`trusted-brand flex shrink-0 items-center text-paper transition-colors duration-300 hover:text-accent ${copy ? "motion-reduce:hidden" : ""}`}
          >
            <Mark c={c} />
            <span className={`whitespace-nowrap ${c.mark || c.photo ? "font-display font-semibold" : "trusted-signature serif"}`}>{c.short ?? c.name}</span>
          </Link>
        )),
      )}
    </div>
  );
}

export function TrustedBy() {
  const rows = useRef<HTMLDivElement>(null);
  // The rows only move while they are on screen: off it they would keep the browser busy for as long as the page is open.
  useEffect(() => {
    const el = rows.current;
    if (!el) return;
    const io = new IntersectionObserver((seen) => el.toggleAttribute("data-away", !seen.at(-1)!.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (!clients.length) return null;
  // the second row starts partway through the list, so the same brand doesn't sit above itself
  const half = Math.ceil(clients.length / 2);

  return (
    <div className="text-center">
      <h2 className="trusted-heading font-display font-bold">Trusted by</h2>
      <ul className="sr-only">
        {clients.map((c) => (
          <li key={c.name}>
            {c.name}
          </li>
        ))}
      </ul>
      <div ref={rows} aria-hidden className="trusted-rows relative overflow-hidden motion-reduce:before:hidden motion-reduce:after:hidden">
        <Row list={clients} />
        <Row list={[...clients.slice(half), ...clients.slice(0, half)]} back />
      </div>
    </div>
  );
}
