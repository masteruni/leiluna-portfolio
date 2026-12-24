"use client";

import Link from "next/link";
import { projects } from "@/content/projects";
import { recent } from "@/content/recent";
import { clients, stats } from "@/content/site";
import { useAnchor } from "@/lib/anchor";
import { AnimatedTooltip } from "./ui/animated-tooltip";

// The clients behind the numbers in the hero come first: the line only has room to name two, and their results are on the
// page to check. The others follow, newest first.
const proven = projects.filter((p) => stats.some((s) => s.proof?.includes(p.slug))).map((p) => p.client);
const list = [...clients.filter((c) => proven.includes(c.name)), ...clients.filter((c) => !proven.includes(c.name))];

// Social proof at the moment of decision: sits right under a "Start a project" button and names brands we've worked
// with, as a row of overlapping client logos. It links to Recent work, where their latest pieces are. (Worded as
// "Trusted by", never "now working with": the site doesn't say which clients are current.)
// Driven by `clients` in src/content/site.ts, so it stays current as clients change. With a mouse, each logo names its
// brand in a tooltip.
export function TrustLine({ align = "start", className = "" }: { align?: "start" | "center"; className?: string }) {
  const anchor = useAnchor();
  if (!list.length) return null;
  const [a, b] = list.map((c) => c.short ?? c.name);
  const rest = list.length - 2;
  const names = list.length === 1 ? a : rest > 0 ? `${a}, ${b} and ${rest} more` : `${a} and ${b}`;

  return (
    <Link
      href={recent.length ? "/#recent" : "/#work"}
      onClick={anchor}
      className={`group inline-flex items-center gap-3 text-sm text-paper/60 transition-colors hover:text-paper pointer-coarse:min-h-11 ${
        align === "center" ? "flex-col justify-center text-center sm:flex-row sm:text-left" : ""
      } ${className}`}
    >
      <AnimatedTooltip
        items={list.flatMap((c) => (c.logo ? { name: c.name, image: c.logo } : [])).slice(0, 4)}
        className="shrink-0 -space-x-2"
        itemClassName="transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-0.5 first:group-hover:translate-x-0"
        imageClassName="size-7 ring-2 ring-ink"
      />
      <span>
        Trusted by <span className="text-paper/85 group-hover:text-paper">{names}</span>
      </span>
    </Link>
  );
}
