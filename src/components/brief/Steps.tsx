"use client";

import { useRoving } from "@/lib/roving";
import { MoonPhase } from "../Eyebrow";

// How far along the brief is: a moon per step, waxing to full at the last. On small screens a row of moons along the top,
// on large ones a list down the side, where each step also says what it came to: the brief, read back as it fills up.
// Any step can be gone back to.
export function Steps({ step, names, answers, onGo }: { step: number; names: string[]; answers: string[]; onGo: (n: number) => void }) {
  const roving = useRoving(names.length, step);
  return (
    <ol className="brief-steps" aria-label="Brief steps" {...roving.row}>
      {names.map((name, n) => (
        <li key={n}>
          <button type="button" {...roving.stop(n)} onClick={() => n !== step && onGo(n)} aria-current={n === step ? "step" : undefined} className="brief-step group">
            <MoonPhase lit={n <= step || answers[n] ? (n + 1) / names.length : 0} className="relative size-6 text-paper" />
            <span className="min-w-0 max-lg:sr-only">
              <span className={`block transition-colors ${n === step ? "font-medium text-paper" : "text-paper/65 group-hover:text-paper"}`}>{name}</span>
              {answers[n] && <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-paper/65 [overflow-wrap:anywhere]">{answers[n]}</span>}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
