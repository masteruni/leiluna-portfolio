"use client";

import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { services } from "@/content/site";
import { useAnchor } from "@/lib/anchor";
import { useStill, wantsLessMotion } from "@/lib/still";
import { Eyebrow } from "./Eyebrow";
import { examples } from "./orbits/examples";
import { OrbitStage } from "./orbits/OrbitStage";
import { ServiceItems } from "./orbits/ServiceItems";
import { ServiceNames } from "./orbits/ServiceNames";
import { ServiceRows } from "./orbits/ServiceRows";
import { SectionHead } from "./SectionHead";
import { StartLink } from "./StartLink";
import { buttonClass } from "./ui";

// The five services. On a computer or a tablet held sideways: one pinned screen where scrolling turns five planets, one
// per service, round a window onto our work. On a phone, an upright tablet or in a low window: five rows that open.
export function Orbits() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [said, setSaid] = useState(""); // for screen readers: the service that was just chosen
  const still = useStill();
  const lenis = useLenis();
  const anchor = useAnchor();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // How far the system has turned, in services. It turns once per service, when that service takes over, and runs on by
  // itself from there: it never stutters behind a finger or a wheel, and never stops with a planet across the window.
  const wanted = useMotionValue(0);
  const turn = useSpring(wanted, { stiffness: 70, damping: 19 });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(services.length - 1, Math.floor(p * services.length));
    if (next === active) return;
    setActive(next);
    wanted.set(next);
    if (still) turn.jump(next);
  });

  const pick = (i: number) => {
    const el = ref.current;
    if (!el) return;
    setSaid(`Showing ${services[i].title}`);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const to = top + ((el.offsetHeight - window.innerHeight) * (i + 0.5)) / services.length;
    if (lenis) lenis.scrollTo(to, { duration: 1.2, immediate: wantsLessMotion() });
    else window.scrollTo({ top: to });
  };

  const { more } = examples[services[active].id];
  return (
    <section id="services" className="orbits relative">
      <div data-land className="orbit-land" />
      <div ref={ref} className="orbit-pin">
        <div className="orbit-screen">
          <div className="orbit-wide">
            <Eyebrow id="services" as="h2" />
          </div>

          <div className="orbit-wide orbit-copy">
            <div className="orbit-details">
              {services.map((s, i) => (
                <div key={s.id} className="orbit-detail" data-on={i === active || undefined}>
                  <h3 className="orbit-title title-inner">
                    <Title of={s.title} />
                  </h3>
                  <p className="orbit-blurb">{s.blurb}</p>
                  <ServiceItems service={s} />
                </div>
              ))}
            </div>
            {/* one set of buttons for all five, outside the panels that take turns, so the keyboard never lands on one
                that can't be seen */}
            <div className="orbit-next">
              <StartLink from="services" service={services[active].id} className={buttonClass("primary", "lg", "text-base! short:py-2.5!")}>
                Ask about this<span className="sr-only"> service: {services[active].title}</span>
              </StartLink>
              {more && (
                <Link
                  href={more.href}
                  onClick={anchor}
                  className="underline decoration-paper/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
                >
                  <span key={active} className="fade-in">
                    {more.label}
                  </span>
                </Link>
              )}
            </div>
          </div>

          <OrbitStage active={active} turn={turn} onPick={pick} />

          <div className="orbit-wide orbit-foot">
            <ServiceNames active={active} progress={scrollYProgress} onPick={pick} />
          </div>
          <p role="status" className="sr-only">
            {said}
          </p>
        </div>
      </div>

      <div className="orbit-rows section">
        <SectionHead id="services" lines={["Take one,", "or all five."]} />
        <ServiceRows />
      </div>
    </section>
  );
}

// A name of two words takes two lines like the longer ones, so the words under all five start at the same height.
function Title({ of }: { of: string }) {
  const words = of.split(" ");
  if (words.length !== 2) return of;
  return (
    <>
      {words[0]} <br />
      {words[1]}
    </>
  );
}
