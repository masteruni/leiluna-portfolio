"use client";

import { useRef, useState } from "react";
import { pieceById, type Piece } from "@/content/library";
import { months, progressOf, totals, weekday, type Month } from "@/content/month";
import { services, site } from "@/content/site";
import { useGoToBrief } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { useStill } from "@/lib/still";
import { track } from "@/lib/track";
import { CallLink } from "./CallLink";
import { Calendar } from "./month/Calendar";
import { DaySheet, titleOf } from "./month/DaySheet";
import { MonthPicker } from "./month/MonthPicker";
import { Seam } from "./Seam";
import { SectionHead } from "./SectionHead";
import { Button } from "./ui";

const socialMedia = services.find((s) => s.id === "social")!.title;

// The month's own pieces, in the order they go out: what the viewer steps through.
const piecesOf = (m: Month): Piece[] => [...new Set(m.days.flatMap((d) => d.piece?.id ?? []))].flatMap((id) => pieceById(id) ?? []);

// What a client actually gets in a month, as a planner printed on paper: every day shows what goes out, with a print of the
// real piece, and picking a day opens its production sheet, from ideation to publishing, against a sample "today". The
// tabs on top fill the same plan with another industry's pieces. Below it, what the month adds up to, and what it costs.
export function MonthPlan() {
  const [{ month, was, turn }, setShown] = useState<{ month: Month; was?: Month; turn: number }>({ month: months[0], turn: 0 });
  const [sel, setSel] = useState(14);
  const [byKey, setByKey] = useState(false);
  const [said, setSaid] = useState("");
  const still = useStill();
  const sheet = useRef<HTMLDivElement>(null);
  const goToBrief = useGoToBrief();
  const day = month.days[sel - 1];

  // (`said` is for screen readers. With the arrow keys they read out the day they land on, so there's nothing to add.)
  const pick = (n: number, key = false) => {
    setSel(n);
    setByKey(key);
    const { steps, done } = progressOf(month.days[n - 1]);
    setSaid(key ? "" : `Day ${n}, ${weekday(n)}: ${titleOf(month.days[n - 1])}. ${done} of ${steps.length} steps done.`);
  };
  // On a phone the production sheet sits below the calendar: a tap brings it into view, just far enough that the calendar
  // stays in reach.
  const tap = (n: number, key: boolean) => {
    pick(n, key);
    if (key || window.matchMedia("(min-width: 64rem)").matches) return;
    requestAnimationFrame(() => sheet.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }));
  };
  const show = (id: string) => {
    const next = months.find((m) => m.id === id)!;
    setShown({ month: next, was: month, turn: turn + 1 });
    setSaid(`Now showing a sample month for ${next.name.toLowerCase()}.`);
  };
  const start = () => {
    track("Start project", { from: "month" });
    openBriefWith({ need: socialMedia, message: month === months[0] ? undefined : `A month like your sample for ${month.name.toLowerCase()}.` });
    goToBrief();
  };

  return (
    <section id="month" className="day day-stock section month relative max-sm:px-3!" aria-labelledby="month-title">
      <Seam edge="top" />
      <Seam edge="bottom" />
      <div className="mx-auto max-w-7xl">
        {/* centred, under the crest of the curve */}
        <SectionHead id="month" titleId="month-title" lines={["A month with us,", "day by day."]} wide className="max-lg:px-2 text-center [&_.section-intro]:mx-auto">
          What goes out, and when, on a sample content plan. Pick any day to see what&apos;s being made for it and where each step stands.
        </SectionHead>

        <div className="section-body month-layout">
          <MonthPicker value={month.id} onChange={show} />
          <div className="month-sheet month-calendar">
            <p className="month-name">
              <span className="font-display font-semibold tracking-[-0.02em]">A sample month for {month.name.toLowerCase()}</span>
              <span className="text-[0.9375rem] text-muted">Sample plan with our own pieces</span>
            </p>
            <Calendar month={month} was={was} turn={turn} sel={sel} glide={!still && !byKey} onPick={tap} />
          </div>
          <div ref={sheet} className="month-aside">
            <DaySheet day={day} last={month.days.length} list={piecesOf(month)} fade={!still && !byKey} onStep={(by) => pick(sel + by)} />
          </div>
          <p role="status" className="sr-only">
            {said}
          </p>
        </div>

        {/* what the month adds up to */}
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t-2 border-paper px-2 pt-8 sm:px-0 lg:grid-cols-[1fr_1fr_1.35fr_1fr]">
          {totals.map((t) => (
            <div key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 max-w-[24ch] text-balance text-base leading-snug text-paper/75 sm:max-w-none">{t.label}</dt>
              <dd className="font-display text-[clamp(3.25rem,6.4vw,5.75rem)] font-bold leading-none tracking-[-0.045em]">{t.value}</dd>
            </div>
          ))}
        </dl>

        {/* what it costs: a separate matter, since every plan is fitted to the brand */}
        <div className="month-price">
          <p className="max-w-[38rem] text-xl leading-normal text-paper/80">
            <span className="text-paper">This is a sample month.</span> What yours holds depends on the plan. Plans start at {site.plansFrom}, and we&apos;ll fit one to you on
            a free call.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button onClick={start} className="min-h-13 px-7 text-base!">
              Start a project
            </Button>
            <CallLink from="month" className="text-base">
              Book a free call
            </CallLink>
          </div>
        </div>
      </div>
    </section>
  );
}
