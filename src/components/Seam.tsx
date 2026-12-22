// A section's curved edge, so a pale "day" section rises out of the night like the top of a moon and sets again below,
// instead of meeting it in a straight line. Goes inside the section (which must be `relative`): it takes the
// section's own background colour and overlaps its neighbour, adding no height. Pure SVG, nothing moves.
export function Seam({ edge }: { edge: "top" | "bottom" }) {
  const top = edge === "top";
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 z-10 block h-(--seam) w-full ${top ? "bottom-[calc(100%-1px)]" : "top-[calc(100%-1px)]"}`}
    >
      {/* (the ends sit just off screen, so the 1px overlap leaves no flat step at the sides) */}
      <path d={top ? "M-40 101 V100 Q720 -100 1480 100 V101 Z" : "M-40 -1 V0 Q720 200 1480 0 V-1 Z"} fill="var(--ink)" />
    </svg>
  );
}
