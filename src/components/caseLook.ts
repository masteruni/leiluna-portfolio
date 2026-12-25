import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { clientPieces } from "@/content/recent";

// How a case study is staged, read from its own content in src/content/projects.ts, so its homepage scene and its
// page always match:
//   - "films": a client whose story is the work itself: the pieces, hung as a wall (FilmWall.tsx). (Without any of them
//     left in recent.ts it's told like the others.)
//   - "scale": a project with a "680×" style figure is drawn to scale: a big disc and the small dot it dwarfs, on the
//     client's bright colour (ScaleDisc.tsx)
//   - "wings": any other project is staged on its brand artwork (the last picture of its gallery), in the client's
//     dark colour
export function caseLook(p: Project) {
  const metrics = p.metrics ?? [];
  const ratio = metrics.find((m) => /^\d[\d.,]*×$/.test(m.value));
  const lead = ratio ?? metrics.at(0); // (a story can come without numbers)
  const films = (p.pieces ?? []).flatMap(({ id, ...look }) => {
    const piece = clientPieces.find((c) => c.id === id);
    return piece ? [{ piece, ...look }] : [];
  });
  const staging = films.length ? "films" : ratio ? "scale" : "wings";
  const pictures = (p.gallery ?? []).filter((g) => "src" in g);
  return {
    // the class that carries the staging and its colours (work.css); the header takes the same side
    scene: `work-${staging} ${staging === "scale" ? "day" : "night"}`,
    over: staging === "scale" ? ("over-day" as const) : ("over-night" as const),
    lead,
    rest: metrics.filter((m) => m !== lead),
    ratio: ratio ? parseFloat(ratio.value.replace(/,/g, "")) : null,
    art: staging === "wings" ? pictures.slice(1).at(-1)?.src : undefined,
    films,
    colors: { "--c1": p.palette[0], "--c2": p.palette[1] } as CSSProperties,
  };
}

// Breaks a title into short lines, for the places where it's set very large: at a comma if it has one, and whatever is
// still long into two halves of about the same length. "One brand, / six ways / to show it"
export function titleLines(title: string) {
  return title
    .replace(", ", ",\n")
    .split("\n")
    .flatMap((part) => {
      const words = part.split(" ");
      if (part.length < 15 || words.length < 2) return [part];
      const halves = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
      return halves.sort((a, b) => Math.abs(a[0].length - a[1].length) - Math.abs(b[0].length - b[1].length))[0];
    });
}

// Keeps a number and what it counts on one line: "147K reposts" never ends a line at "147K".
export const keepNumbers = (text: string) => text.replace(/(\d[KM]?\+?) (?=[a-z])(?!and )/g, "$1\u00a0");
