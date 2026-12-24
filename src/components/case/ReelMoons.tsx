import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";

// The page's best reels as moons, each drawn to scale: the area of a moon is the views of its reel. It's a real list with
// real numbers in it, so it can be read aloud, copied and searched, which the client's screenshot can't.
export function ReelMoons({ views, className = "" }: { views: NonNullable<Project["reels"]>["views"]; className?: string }) {
  const most = Math.max(...views.map(parseFloat)); // (all in millions)
  return (
    <ol className={`case-moons ${className}`}>
      {views.map((v, i) => (
        // areas compare, so widths compare by the square root
        <li key={i} style={{ "--d": Math.sqrt(parseFloat(v) / most).toFixed(3) } as CSSProperties}>
          {v}
          <span className="sr-only"> views</span>
        </li>
      ))}
    </ol>
  );
}
