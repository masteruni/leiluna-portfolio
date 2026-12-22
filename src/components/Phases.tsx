import { process } from "@/content/site";
import { CallLink } from "./CallLink";
import { Moon } from "./MoonArt";
import { SectionHead } from "./SectionHead";

// The moon of each phase, from the first sliver to full, and how much light it gives.
const moons = [
  { phase: "1", halo: 0.2 },
  { phase: "2", halo: 0.4 },
  { phase: "3", halo: 0.6 },
  { phase: "4", halo: 0.85 },
  { phase: "full", halo: 1 },
] as const;

// The five phases of a project as five real phases of the moon, waxing from left to right along the path a moon
// takes across the sky. The moons follow the path; the words under them share their lines, so the five can be read
// across. On phones and small tablets the same moons run down the page, each beside its name.
export function Phases() {
  return (
    <section id="process" className="plum section story-before-seam relative">
      <div className="mx-auto max-w-7xl">
        <SectionHead id="process" lines={["From new moon", "to full orbit."]}>
          Five phases in order the first time, then Create, Launch and Grow on repeat every month. You always know what&apos;s being made, why, and what you get back.
        </SectionHead>

        <div className="section-body relative">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden className="story-path pointer-events-none absolute hidden lg:block">
            <path d="M-500 400Q500 -400 1500 400" fill="none" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol className="story-phases relative">
            {process.map((p, i) => (
              <li key={p.title} className="story-phase">
                <Moon {...moons[i]} sizes="(min-width: 1024px) 18vw, (min-width: 640px) 13rem, 8.5rem" className="story-phase-moon" />
                <div className="self-center sm:self-end lg:self-start">
                  <p className="text-[15px] font-medium text-accent">Phase {i + 1}</p>
                  <h3 className="mt-1 font-display text-4xl font-semibold leading-none tracking-[-0.035em] lg:text-[clamp(2rem,2.9vw,2.6rem)]">{p.title}</h3>
                </div>
                <p className="story-phase-text max-w-[44ch] text-[17px] leading-relaxed text-paper/75 lg:text-base lg:leading-relaxed">{p.text}</p>
                <p className="story-phase-text max-w-[44ch] border-t border-line pt-4 text-base leading-snug text-paper">
                  <span className="block text-sm text-muted">You get</span>
                  {p.output}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-14 flex flex-col gap-2 text-xl text-paper/85 sm:flex-row sm:items-baseline sm:gap-3">
          Ready for Phase 1? <CallLink from="process">Book a free 30-min call</CallLink>
        </p>
      </div>
    </section>
  );
}
