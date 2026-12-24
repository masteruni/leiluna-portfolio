import Link from "next/link";
import { founders, site } from "@/content/site";
import { AnimatedTooltip } from "../ui/animated-tooltip";

// Whose page this is, for someone who was sent a link to one piece or to a shortlist and has never heard of the studio.
export function FromStudio({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`viewer-from group ${className}`}>
      <AnimatedTooltip
        items={founders.flatMap((f) => (f.photo ? { name: f.fullName, image: f.photo, face: f.face } : []))}
        size={32}
        className="shrink-0 -space-x-2"
        imageClassName="size-8 bg-brand-3 ring-2 ring-ink"
      />
      <span>
        From <span className="viewer-from-name">{site.name}</span>, a two-person social media and video studio
      </span>
    </Link>
  );
}
