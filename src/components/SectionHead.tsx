import type { ReactNode } from "react";
import type { SectionId } from "@/lib/sections";
import { Eyebrow } from "./Eyebrow";
import { LineReveal } from "./LineReveal";

// The opening of every section, in one place so they all share one scale and one spacing (the sizes are in globals.css):
// the moon marker, the headline on its two lines, and the short intro under it. Lay it out from outside, with
// `className` ("text-center", for one).
export function SectionHead({ id, titleId, lines, lineClassName, className = "", children }: {
  id: SectionId;
  titleId?: string;
  lines: ReactNode[];
  lineClassName?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`section-head ${className}`}>
      <Eyebrow id={id} />
      <h2 id={titleId} className="title-section">
        <LineReveal inView lines={lines} lineClassName={lineClassName} />
      </h2>
      {children && <p className="section-intro">{children}</p>}
    </div>
  );
}
