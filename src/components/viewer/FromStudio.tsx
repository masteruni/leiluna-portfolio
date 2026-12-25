import Link from "next/link";
import { founders, site } from "@/content/site";
import { AnimatedTooltip } from "../ui/animated-tooltip";

// Whose page this is, for someone who was sent a link to one piece or to a shortlist and has never heard of the studio:
// their names lead to the page about the two of them, the studio's to the homepage.
export function FromStudio({ className = "" }: { className?: string }) {
  return (
    <p className={`viewer-from ${className}`}>
      {/* (the same link as the names, for whoever presses the faces) */}
      <Link href="/hire" tabIndex={-1} aria-hidden className="viewer-from-faces">
        <AnimatedTooltip
          items={founders.flatMap((f) => (f.photo ? { name: f.fullName, image: f.photo, face: f.face } : []))}
          size={32}
          className="-space-x-2"
          imageClassName="size-8 bg-brand-3 ring-2 ring-ink"
        />
      </Link>
      <span>
        From <Link href="/hire">{founders.map((f) => f.name).join(" and ")}</Link> at <Link href="/" className="whitespace-nowrap">{site.name}</Link>, <span className="whitespace-nowrap">a two-person</span> social media and video studio
      </span>
    </p>
  );
}
