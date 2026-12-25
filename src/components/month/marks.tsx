import type { TaskState } from "@/content/month";

// What's drawn on the planner by hand. The words beside them say the same, so they're all hidden from screen readers.
// (forced-colors: Windows' high contrast, where they're drawn in the visitor's own colors.)

// How far a piece has got: one short bar per step, inked in as each is done.
export function Steps({ done, total, className = "" }: { done: number; total: number; className?: string }) {
  return (
    <span aria-hidden className={`flex gap-0.5 ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-[3px] flex-1 rounded-full forced-colors:bg-[CanvasText] ${i < done ? "bg-(--pen)" : "bg-current opacity-20"}`} />
      ))}
    </span>
  );
}

// Today, circled in pen.
export function PenCircle() {
  return (
    <svg viewBox="0 0 60 48" preserveAspectRatio="none" aria-hidden className="month-circle">
      <path
        d="M41 4.5C24 .8 4.5 8 3.2 23.6 2 38 18 45.6 32 44.8 47 44 57.4 35 56.6 22.4 55.8 9.4 39 2.2 21 6.4"
        fill="none"
        stroke="var(--pen)"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// A hand-ticked box: ticked when done, half drawn in while it's being worked on, empty when it's still to come.
export function StepBox({ state }: { state: TaskState }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden className="size-[1.375rem] shrink-0 overflow-visible forced-colors:[--ink:Canvas] forced-colors:[--paper:CanvasText]" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect
        x="1.5"
        y="1.5"
        width="19"
        height="19"
        rx="5"
        stroke={state === "now" ? "var(--pen)" : "var(--paper)"}
        strokeOpacity={state === "next" ? 0.4 : 1}
        strokeWidth="1.6"
        fill={state === "done" ? "var(--paper)" : "none"}
      />
      {state === "done" && <path d="M6 11.4 9.8 15 16.4 7.4" stroke="var(--ink)" strokeWidth="2.2" />}
      {state === "now" && <rect x="6" y="6" width="10" height="10" rx="2.5" fill="var(--pen)" />}
    </svg>
  );
}
