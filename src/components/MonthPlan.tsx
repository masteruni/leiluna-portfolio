"use client";

import Image from "next/image";
import { useLenis } from "lenis/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { pieces } from "@/content/library";
import { kindLabel, kindShort, monthPlan, taskState, tasksFor, today, type DayKind, type TaskState } from "@/content/month";
import { site } from "@/content/site";
import { CallLink } from "./CallLink";
import { Seam } from "./Seam";
import { SectionHead } from "./SectionHead";
import { IconButton } from "./ui";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type Day = { n: number; kind: DayKind | "story"; piece?: (typeof pieces)[number] };

const days: Day[] = Array.from({ length: monthPlan.length }, (_, i) => {
  const n = i + 1;
  const d = monthPlan.days[n];
  return { n, kind: d?.kind ?? "story", piece: d?.piece ? pieces.find((p) => p.id === d.piece) : undefined };
});

// What a client actually gets in a month, as a planner printed on paper: every day shows what goes out, with a small
// print of the real piece, and picking a day opens its production sheet, from ideation to publishing, against a
// sample "today". Below it, what the month adds up to.
export function MonthPlan() {
  const [sel, setSel] = useState(14);
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const day = days[sel - 1];
  const detail = useRef<HTMLDivElement>(null);
  // On a phone the production sheet sits below the calendar, so a tap brings it into view.
  const pick = (n: number) => {
    setSel(n);
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    requestAnimationFrame(() => {
      const el = detail.current;
      if (!el) return;
      // Touch screens scroll natively (the smooth-scroll library only drives mouse and trackpad scrolling).
      if (lenis && !window.matchMedia("(pointer: coarse)").matches) lenis.scrollTo(el, { offset: -100, duration: 0.8 });
      else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };

  return (
    <section id="month" className="day day-stock section relative max-sm:px-3!" aria-labelledby="month-title">
      <Seam edge="top" />
      <Seam edge="bottom" />
      <div className="mx-auto max-w-7xl">
        {/* centred, under the crest of the curve */}
        <SectionHead id="month" titleId="month-title" lines={["A month with us,", "day by day."]} className="px-2 text-center [&_.section-intro]:mx-auto">
          What goes out, and when, on a sample content plan. Pick any day to see what&apos;s being made for it and where each step stands.
        </SectionHead>

        <div className="section-body grid gap-8 lg:grid-cols-[minmax(0,1fr)_23.5rem] lg:gap-8">
          {/* the calendar */}
          <div className="month-sheet self-start">
            <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-paper px-3 py-3.5 sm:px-4 lg:h-[3.875rem] lg:items-center lg:py-0">
              <span className="font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">{monthPlan.name}</span>
              <span className="text-[15px] text-muted">Today is day {today}</span>
            </p>
            <div className="month-grid grid grid-cols-7" role="group" aria-label="A sample month, day by day">
              {WEEKDAYS.map((d) => (
                <div key={d} aria-hidden className="month-cell px-2 py-2 text-[13px] font-medium text-muted sm:px-3 sm:text-sm">
                  <span className="sm:hidden">{d[0]}</span>
                  <span className="max-sm:hidden">{d.slice(0, 3)}</span>
                </div>
              ))}
              {days.map((d) => (
                <DayCell key={d.n} day={d} on={d.n === sel} still={!!reduce} onPick={() => pick(d.n)} />
              ))}
              {/* the key, printed in the days the month doesn't have */}
              <p className="month-cell col-span-5 flex flex-wrap content-center gap-x-5 gap-y-1.5 px-3 py-3 text-[13px] leading-tight text-paper/75 sm:text-sm">
                {(["reel", "carousel", "story", "plan"] as const).map((k) => (
                  <span key={k} className="flex items-center gap-2">
                    <KindMark kind={k} />
                    {k === "plan" ? "Strategy call and report" : kindLabel[k]}
                  </span>
                ))}
                <span className="hidden items-center gap-2 lg:flex">
                  <Steps done={3} total={6} className="w-9" /> Production progress
                </span>
              </p>
            </div>
          </div>

          {/* the selected day */}
          <div ref={detail} className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
            <DaySheet day={day} onStep={(step) => setSel((n) => Math.min(monthPlan.length, Math.max(1, n + step)))} />
          </div>
        </div>

        {/* what the month adds up to */}
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t-2 border-paper px-2 pt-8 sm:px-0 lg:grid-cols-[1fr_1fr_1.35fr_1fr]">
          {monthPlan.totals.map((t) => (
            <div key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 max-w-[24ch] text-base leading-snug text-paper/75">{t.label}</dt>
              <dd className="font-display text-[clamp(3.25rem,6.4vw,5.75rem)] font-bold leading-none tracking-[-0.045em]">{t.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-14 flex flex-col gap-2 px-2 text-xl text-paper/85 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3 sm:px-0">
          <span>Plans start at {site.plansFrom}. Want to know what yours would look like?</span>
          <CallLink from="month">Book a free call</CallLink>
        </p>
      </div>
    </section>
  );
}

const wide = (p: (typeof pieces)[number]) => p.format === "wide";

// One day of the calendar: a strong numeral, the printed mark for what goes out, and a small print of the piece.
function DayCell({ day: d, on, still, onPick }: { day: Day; on: boolean; still: boolean; onPick: () => void }) {
  const isToday = d.n === today;
  const tasks = tasksFor(d.kind, d.n);
  const done = tasks.filter((t) => taskState(d.n - t.before) === "done").length;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Day ${d.n}${isToday ? " (today)" : ""}: ${kindLabel[d.kind]}${d.piece ? `, ${d.piece.style}` : ""}, ${status(tasks.length, done, d.n).toLowerCase()}`}
      onClick={onPick}
      className={`month-cell month-day text-left transition-colors duration-200 ${on ? "text-ink" : "hover:bg-paper/[0.05]"}`}
    >
      {/* the picked day is one block of ink that glides from the last day to this one */}
      {on && (
        <motion.span
          aria-hidden
          layoutId="month-selected"
          transition={still ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 42 }}
          className="pointer-events-none absolute -inset-px rounded-[0.7rem] bg-paper"
        />
      )}
      <span className={`month-numeral ${d.kind === "story" && !on ? "text-muted" : ""}`}>
        {d.n}
        {isToday && <PenCircle on={on} />}
      </span>
      {d.piece && (
        <span className={`month-print ${wide(d.piece) ? "month-print-wide" : d.kind === "reel" ? "month-print-reel" : ""}`}>
          <Image src={d.piece.poster ?? d.piece.src!} alt="" fill sizes="96px" className="object-cover object-top" />
        </span>
      )}
      <span className="month-kind">
        <KindMark kind={d.kind} on={on} />
        <span className="hidden text-[13px] leading-none min-[1280px]:block">{kindShort[d.kind]}</span>
      </span>
      {d.piece && <Steps done={done} total={tasks.length} on={on} className="month-steps" />}
    </button>
  );
}

// The printed marks, told apart by shape as well as colour: a tall frame for a reel, a square for a post, a broken
// ring for stories, a half moon for the strategy call and the report.
function KindMark({ kind, on = false }: { kind: Day["kind"]; on?: boolean }) {
  const pink = on ? "var(--brand)" : "var(--accent)";
  return (
    <svg viewBox="0 0 14 14" aria-hidden className="size-3.5 shrink-0">
      {kind === "reel" && <rect x="3" y="0.75" width="8" height="12.5" rx="2" fill={pink} />}
      {kind === "carousel" && <rect x="1.5" y="1.5" width="11" height="11" rx="2" fill="currentColor" />}
      {kind === "story" && <circle cx="7" cy="7" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="8.4 2.49" />}
      {(kind === "plan" || kind === "report") && (
        <>
          <circle cx="7" cy="7" r="5.5" fill="none" stroke={pink} strokeWidth="1.4" />
          <path d="M7 1.5a5.5 5.5 0 0 1 0 11Z" fill={pink} />
        </>
      )}
    </svg>
  );
}

// How far a piece has got: one short bar per step, inked in as each is done.
function Steps({ done, total, on = false, className = "" }: { done: number; total: number; on?: boolean; className?: string }) {
  return (
    <span aria-hidden className={`flex gap-0.5 ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-[3px] flex-1 rounded-full ${i < done ? (on ? "bg-brand" : "bg-accent") : "bg-current opacity-20"}`} />
      ))}
    </span>
  );
}

// Today, circled in pen.
function PenCircle({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 60 48" preserveAspectRatio="none" aria-hidden className="absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+1rem)] overflow-visible">
      <path
        d="M41 4.5C24 .8 4.5 8 3.2 23.6 2 38 18 45.6 32 44.8 47 44 57.4 35 56.6 22.4 55.8 9.4 39 2.2 21 6.4"
        fill="none"
        stroke={on ? "var(--brand)" : "var(--accent)"}
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const status = (total: number, done: number, n: number) =>
  done === total ? (n < today ? "Published" : "Done") : done > 0 || n === today ? "In production" : "Planned";

const blurb: Record<DayKind | "story", string> = {
  reel: "Every reel goes through the same steps, each with its own deadline, so nothing is rushed on the day it goes out.",
  carousel: "Carousels and graphic posts follow the same steps, with design in place of the edit.",
  plan: "We review last month together, agree on this month's content pillars and hooks, and lock the posting calendar.",
  report: "Views, reach, saves and follower growth from your own insights, what worked, and what we'll do more of next month.",
  story: "Daily stories, replies to comments and messages, and scheduling, so the page stays active between the big posts.",
};

const dueLabel = (due: number) => (due < 1 ? "Last month" : due === today ? "Today" : `Day ${due}`);

// A hand-ticked box: ticked when done, half drawn in while it's being worked on, empty when it's still to come.
function StepBox({ state }: { state: TaskState }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden className="size-[1.375rem] shrink-0 overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect
        x="1.5"
        y="1.5"
        width="19"
        height="19"
        rx="5"
        stroke={state === "now" ? "var(--accent)" : "var(--paper)"}
        strokeOpacity={state === "next" ? 0.4 : 1}
        strokeWidth="1.6"
        fill={state === "done" ? "var(--paper)" : "none"}
      />
      {state === "done" && <path d="M6 11.4 9.8 15 16.4 7.4" stroke="var(--ink)" strokeWidth="2.2" />}
      {state === "now" && <rect x="6" y="6" width="10" height="10" rx="2.5" fill="var(--accent)" />}
    </svg>
  );
}

const stateText: Record<TaskState, string> = { done: "done", now: "in progress", next: "to do" };

// The picked day as a production sheet: the date and the piece at the top, then every step with its own deadline.
// The arrows leaf through the month from here, so on a phone there's no need to scroll back up to the calendar.
function DaySheet({ day, onStep }: { day: Day; onStep: (step: 1 | -1) => void }) {
  const tasks = tasksFor(day.kind, day.n).map((t) => {
    const due = day.n - t.before;
    return { ...t, due, state: taskState(due) };
  });
  const done = tasks.filter((t) => t.state === "done").length;
  const title =
    day.kind === "reel" || day.kind === "carousel"
      ? (day.piece?.style ?? kindLabel[day.kind])
      : { plan: "Strategy call and calendar", report: "Monthly report", story: "Stories and community" }[day.kind];
  const label = status(tasks.length, done, day.n);
  return (
    <div className="month-sheet">
      <div className="flex items-center justify-between gap-4 border-b-2 border-paper py-2 pl-5 pr-3">
        <span className="font-display text-lg font-semibold tracking-[-0.02em]">Production sheet</span>
        <span className="flex gap-1.5">
          <IconButton onClick={() => onStep(-1)} disabled={day.n === 1} label="Previous day">←</IconButton>
          <IconButton onClick={() => onStep(1)} disabled={day.n === monthPlan.length} label="Next day">→</IconButton>
        </span>
      </div>
      <div aria-live="polite">
        <div key={day.n} className="transition-opacity duration-300 ease-[var(--ease-out)] starting:opacity-0">
          <div className="flex gap-5 px-5 pt-5">
            <div className="min-w-0 flex-1">
              <p className="flex items-end gap-3">
                <span className="sr-only">Day </span>
                <span className="font-display text-[5.5rem] font-bold leading-[0.78] tracking-[-0.06em]">{day.n}</span>
                <span className="text-[15px] leading-snug text-muted">
                  <span className="block text-paper">{WEEKDAYS[(day.n - 1) % 7]}</span>
                  {kindLabel[day.kind]}
                </span>
              </p>
              <h3 className="mt-6 font-display text-2xl font-semibold leading-[1.1] tracking-[-0.03em]">{title}</h3>
            </div>
            {day.piece && (
              <span className={`relative shrink-0 self-start overflow-hidden rounded-xl bg-ink-3 ${wide(day.piece) ? "aspect-video w-[7.5rem]" : day.kind === "reel" ? "aspect-[9/16] w-[5.75rem]" : "aspect-[4/5] w-[5.75rem]"}`}>
                <Image src={day.piece.poster ?? day.piece.src!} alt={`${day.piece.title}, from our Library`} fill sizes="120px" className="object-cover object-top" />
              </span>
            )}
          </div>
          <div className="mt-5 px-5">
            <p className="flex items-center justify-between gap-4 text-[15px]">
              <span className="text-paper/75">
                {done} of {tasks.length} steps done
              </span>
              <span
                className={`month-stamp ${label === "In production" ? "border-accent text-accent" : label === "Planned" ? "border-muted text-muted" : "border-paper bg-paper text-ink"}`}
              >
                {label}
              </span>
            </p>
            <Steps done={done} total={tasks.length} className="mt-3" />
          </div>
          <ol className="mt-3 px-5" aria-label={`Checklist for day ${day.n}`}>
            {tasks.map((t) => (
              <li key={t.label} className="flex items-center gap-3 border-b border-line py-[0.7rem] text-base leading-snug last:border-b-0">
                <StepBox state={t.state} />
                <span className={`min-w-0 flex-1 ${t.state === "now" ? "font-medium" : t.state === "done" ? "text-paper/70" : ""}`}>
                  {t.label}
                  <span className="sr-only">, {stateText[t.state]}</span>
                </span>
                <span className={`shrink-0 text-[15px] tabular-nums ${t.state === "now" ? "font-medium text-accent" : "text-muted"}`}>{dueLabel(t.due)}</span>
              </li>
            ))}
          </ol>
          <p className="border-t border-line px-5 pb-5 pt-4 text-[15px] leading-relaxed text-paper/75">{blurb[day.kind]}</p>
        </div>
      </div>
    </div>
  );
}
