"use client";

import { motion, type SVGMotionProps } from "motion/react";

// One half of the Leiluna mark, traced from /brand/mark.png so the two halves lock together exactly as they do in the
// logo. "paper" is the light crescent, "brand" the pink one; stack the two in the same box and they make the mark.
// Each is its own SVG so it can be moved on its own (the intro locks them together, the founders section closes them
// once as they come into view). The light one follows the text colour, so it turns to ink on the light theme, like the mark.
const shapes = {
  paper: {
    d: "M75.6 66.9C72.2 73.3 66 79.3 57.1 82.5C48.2 85.8 36.3 85.6 26.3 79.5C16.2 73.3 9.1 61.2 8.9 48.5C8.7 35.8 15.2 23.4 24.7 15.5C34.2 7.7 46.2 3.8 58.2 3.6C46.1 5.7 36.9 14.7 32.2 23.4C27.5 32.1 26.3 40.7 26.9 48.6C27.5 56.6 30.3 64.3 35.7 70C41.1 75.7 49.3 78.9 57.1 78.1C64.8 77.2 71.4 72.5 75.6 66.9Z",
    fill: "var(--paper)",
  },
  brand: {
    d: "M34.6 38.5C38.8 31.5 46.6 26.3 56 24.2C65.4 22.1 77.1 24.1 85.6 31.5C94.2 38.9 98.8 51.3 97.1 63C95.5 74.7 88.2 85.3 78.5 91.8C68.8 98.3 56.3 101.3 44.4 98.6C56.7 99.6 67.6 91.6 73.2 83.7C78.7 75.8 80.5 67.9 80.6 60.7C80.8 53.6 79.1 46.6 74.9 40.7C70.8 34.9 63.8 30.4 56 29.8C48.2 29.2 40.2 32.7 34.6 38.5Z",
    fill: "var(--brand)",
  },
} as const;

export function Crescent({ tone, ...props }: { tone: keyof typeof shapes } & SVGMotionProps<SVGSVGElement>) {
  return (
    <motion.svg viewBox="0 0 100 100" aria-hidden {...props}>
      <path d={shapes[tone].d} fill={shapes[tone].fill} />
    </motion.svg>
  );
}
