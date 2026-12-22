import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";

// How a case study is staged, read from its own content in src/content/projects.ts, so its homepage scene and its
// page always match:
//   - a project with a "680×" style figure is drawn to scale: a big disc and the small dot it dwarfs, on the
//     client's bright colour (ScaleDisc.tsx)
//   - any other project is staged on its brand artwork (the last image of its gallery), in the client's dark colour
export function caseLook(p: Project) {
  const ratio = p.metrics.find((m) => /^\d[\d.,]*×$/.test(m.value));
  const lead = ratio ?? p.metrics[0];
  const stills = (p.gallery ?? []).filter((src) => !/\.(mp4|webm|mov)$/i.test(src));
  return {
    lead,
    rest: p.metrics.filter((m) => m !== lead),
    ratio: ratio ? parseFloat(ratio.value.replace(/,/g, "")) : null,
    art: stills.length > 1 ? stills[stills.length - 1] : undefined,
    colors: { "--c1": p.palette[0], "--c2": p.palette[1] } as CSSProperties,
  };
}
