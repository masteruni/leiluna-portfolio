"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// From a piece to its client's story. Left out when the viewer was opened on that very page: the visitor is already there.
export function StoryLink({ slug, client }: { slug: string; client: string }) {
  const path = `/work/${slug}`;
  if (usePathname() === path) return null;
  return (
    <Link href={path} className="viewer-story">
      Read the {client.replace(/^The /, "")} story <span aria-hidden>→</span>
    </Link>
  );
}
