"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { KeyboardEvent } from "react";
import { services } from "@/content/site";
import { Globe } from "../Globe";

// The five names along the foot of the pinned screen, each with its planet: where you are among them, and a way to go
// straight to one. The lines above them fill one after another as you scroll, like the bars of a story.
export function ServiceNames({ active, progress, onPick }: { active: number; progress: MotionValue<number>; onPick: (i: number) => void }) {
  // One stop for the Tab key; the left and right arrows move between the names, Home and End go to the first and the last,
  // Enter picks one.
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // (Alt and the left arrow is the browser's Back)
    const names = [...e.currentTarget.querySelectorAll("button")];
    const at = names.findIndex((el) => el === document.activeElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: names.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    names[(to + names.length) % names.length].focus();
  };
  return (
    <div role="toolbar" aria-label="The five services" onKeyDown={arrows} className="orbit-names">
      {services.map((s, i) => (
        <button key={s.id} type="button" tabIndex={i === active ? 0 : -1} aria-current={i === active || undefined} onClick={() => onPick(i)} className="orbit-name">
          <Bar i={i} progress={progress} />
          {/* (the ringed one a little smaller, so its ring stays clear of the name) */}
          <span aria-hidden className={`orbit-name-globe ${i === 2 ? "scale-75" : ""}`}>
            <Globe i={i} sizes="2rem" shade={<span className="orbit-shade rotate-[-35deg]" />} />
          </span>
          {s.short}
          <span className="sr-only">: {s.title}</span>
        </button>
      ))}
    </div>
  );
}

function Bar({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [i / services.length, (i + 1) / services.length], [0, 1]);
  return (
    <span aria-hidden className="orbit-bar">
      <motion.span style={{ scaleX }} />
    </span>
  );
}
