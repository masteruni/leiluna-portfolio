"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { Piece } from "@/content/library";
import { progressOf, today, weekday, type Day, type DayKind, type TaskState } from "@/content/month";
import { PieceArt } from "../PieceArt";
import { factOf } from "../pieceLook";
import { IconButton } from "../ui";
import { PieceLink } from "../viewer/PieceLink";
import { StepBox, Steps } from "./marks";

// What each kind of day is called, and what it means for the client.
const about: Record<DayKind, { fact: string; title: string; text: string }> = {
  reel: {
    fact: "Reel",
    title: "A reel",
    text: "Every reel goes through the same steps, each with its own deadline, so nothing is rushed on the day it goes out.",
  },
  post: { fact: "Post", title: "A carousel or graphic post", text: "Carousels and graphic posts follow the same steps, with design in place of the edit." },
  plan: {
    fact: "Strategy call",
    title: "Strategy call and calendar",
    text: "We review last month together, agree on this month's content pillars and hooks, and lock the posting calendar.",
  },
  report: {
    fact: "Report",
    title: "Monthly report",
    text: "Views, reach, saves and follower growth from your own insights, what worked, and what we'll do more of next month.",
  },
  stories: {
    fact: "Stories and replies",
    title: "Stories and community",
    text: "Daily stories, replies to comments and messages, and scheduling, so the page stays active between the big posts.",
  },
};
export const titleOf = (d: Day) => d.piece?.style ?? about[d.kind].title;

const dueLabel = (due: number) => (due < 1 ? "Last month" : due === today ? "Today" : `Day ${due}`);
const stateText: Record<TaskState, string> = { done: "done", now: "in progress", next: "to do" };
const stamps: Record<string, string> = { "In production": "border-(--pen) text-(--pen)", Planned: "border-muted text-muted" };

// The picked day as a production sheet: the date and the piece (it plays, and opens in the viewer), then every step with its
// own deadline. The arrows leaf through the month, so on a phone there's no need to scroll back up to the calendar. There
// the steps are folded away until they're asked for.
export function DaySheet({ day, last, list, fade, onStep }: { day: Day; last: number; list: Piece[]; fade: boolean; onStep: (by: 1 | -1) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { steps, done, status } = progressOf(day);
  const p = day.piece;
  const { fact, text } = about[day.kind];

  return (
    <div className="month-sheet month-detail">
      <div className="flex items-center justify-between gap-4 border-b-2 border-paper py-1.5 pl-4 pr-2 sm:pl-5 sm:pr-3">
        <span className="font-display text-lg font-semibold tracking-[-0.02em]">Production sheet</span>
        <span className="flex gap-1.5">
          <IconButton onClick={() => onStep(-1)} disabled={day.n === 1} label="Previous day">←</IconButton>
          <IconButton onClick={() => onStep(1)} disabled={day.n === last} label="Next day">→</IconButton>
        </span>
      </div>

      <div key={`${day.n}-${p?.id}`} className={`month-top ${fade ? "transition-opacity duration-300 ease-[var(--ease-out)] starting:opacity-0" : ""}`}>
        {p && (
          <PieceLink p={p} list={list} className="month-piece group">
            <PieceArt p={p} sizes="(min-width: 1024px) 180px, (min-width: 640px) 240px, 40vw" />
            {p.kind === "video" && (
              <span aria-hidden className="month-play group-hover:bg-brand group-hover:text-on-brand">
                <span className="ml-0.5 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
              </span>
            )}
            <span className="sr-only">{p.title}</span>
          </PieceLink>
        )}
        <div className="month-facts">
          <p className="month-date">
            <span className="sr-only">Day </span>
            <span className="month-big">{day.n}</span>
            <span className="block text-[15px] leading-snug text-muted">
              <span className="block text-paper">{weekday(day.n)}</span>
              {p ? factOf(p) : fact}
            </span>
          </p>
          <h3 className="mt-4 font-display text-[1.375rem] font-semibold leading-[1.12] tracking-[-0.025em]">{titleOf(day)}</h3>
          {p ? (
            <p className="mt-1.5 line-clamp-3 text-[15px] leading-snug text-paper/75">{p.title}</p>
          ) : (
            <p className="mt-2 text-base leading-relaxed text-paper/75">{text}</p>
          )}
        </div>
      </div>

      <div className="month-progress">
        <p className="flex items-center justify-between gap-4 text-[15px] text-paper/75">
          <span className={`month-stamp ${stamps[status] ?? "border-paper bg-paper text-ink"}`}>{status}</span>
          {done} of {steps.length} steps done
        </p>
        <Steps done={done} total={steps.length} className="mt-3.5" />
      </div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="month-more">
        See the steps
        <ChevronDown aria-hidden className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <ol id={id} data-open={open || undefined} className="month-steps" aria-label={`Checklist for day ${day.n}`}>
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-3 border-b border-line text-base leading-snug last:border-b-0">
            <StepBox state={s.state} />
            <span className={`min-w-0 flex-1 ${s.state === "now" ? "font-medium" : s.state === "done" ? "text-paper/70" : ""}`}>
              {s.label}
              <span className="sr-only">, {stateText[s.state]}</span>
            </span>
            <span className={`shrink-0 text-[15px] tabular-nums ${s.state === "now" ? "font-medium text-(--pen)" : "text-muted"}`}>{dueLabel(s.due)}</span>
          </li>
        ))}
      </ol>
      {p && <p className="month-text">{text}</p>}
    </div>
  );
}
