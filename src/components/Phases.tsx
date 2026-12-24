import { process } from "@/content/site";
import { CallLink } from "./CallLink";
import { Moon } from "./MoonArt";
import { SectionHead } from "./SectionHead";
import { StartLink } from "./StartLink";
import { buttonClass } from "./ui";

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
// across. On phones and small tablets the same moons run down the page, one compact row each.
export function Phases() {
  return (
    <section id="process" className="plum section story-before-seam relative">
      <div className="mx-auto max-w-7xl">
        <SectionHead id="process" lines={["From new moon", "to full orbit."]} className="phase-head">
          Five phases in order the first time, then Create, Launch and Grow on repeat every month. You always know what&apos;s being made, why, and what you get back.
        </SectionHead>

        <div className="phase-body relative">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden className="phase-path">
            <path d="M-500 400Q500 -400 1500 400" fill="none" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol className="phase-list">
            {process.map((p, i) => (
              <li key={p.title} className="phase">
                <Moon {...moons[i]} sizes="(min-width: 1024px) 18vw, (min-width: 640px) 8rem, 5rem" className="phase-moon" />
                <div className="phase-name">
                  <p className="phase-number">
                    Phase {i + 1}
                    {/* the last three come round again (see the intro) */}
                    {i > 1 && ", every month"}
                  </p>
                  <h3>{p.title}</h3>
                </div>
                <p className="phase-text">{p.text}</p>
                <p className="phase-output">
                  <span className="phase-get">You get</span> {p.output}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="phase-next">
          <p>Ready for Phase 1?</p>
          <StartLink from="process" className={buttonClass("primary", "lg", "text-base!")}>Start a project</StartLink>
          <CallLink from="process">Book a free 30-min call</CallLink>
        </div>
      </div>
    </section>
  );
}
