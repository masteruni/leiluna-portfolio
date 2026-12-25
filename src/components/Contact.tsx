"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/content/site";
import { closeBrief, useAsksForJob, useBriefStage, type Stage } from "@/lib/brief";
import { ignoreSecondTap } from "@/lib/secondTap";
import { wantsLessMotion } from "@/lib/still";
import { Brief } from "./brief/Brief";
import { BriefSent } from "./brief/BriefSent";
import { StartBrief } from "./brief/StartBrief";
import { Ways } from "./brief/Ways";
import { Eyebrow } from "./Eyebrow";
import { LineReveal } from "./LineReveal";
import { MoonRise } from "./MoonRise";
import { TrustLine } from "./TrustLine";

// What stands under the headline. (Someone with a job to fill isn't after ideas.) With the form open it says what the page
// asks for, whatever they answer: a line more or less up here would move the very button they're pressing.
function Intro({ stage }: { stage: Stage }) {
  const jobPost = useAsksForJob(stage === "open" ? "new" : stage);
  const reply = `reply within ${site.replyTime}${jobPost ? "" : " with our first ideas"}.`;
  if (stage === "sent") return `Your ${jobPost ? "job post" : "brief"} is with us. We ${reply}`;
  if (stage === "begun") return `Your answers are still here. Only your name and email are needed, and we ${reply}`;
  return `Four short steps, and only your name and email are needed. We ${reply}`;
}

// The finale: the moon that has been waxing down the page rises, full width, and the one thing to do stands on it. The
// brief (components/brief/) opens in its place; after sending, the people who have it stand there instead. The pages for
// employers have a `headline` of their own.
export function Contact({ headline = ["Let’s build", "your brand."] }: { headline?: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const stage = useBriefStage();
  const lenis = useLenis();
  const start = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  // The moon comes up a little as the section arrives. It stays put on touch screens and with less motion: that's switched
  // off in CSS (.close-rise), so the server's HTML and the browser's always match.
  const rise = useTransform(scrollYProgress, [0, 1], [220, 0]);

  // Closing the brief hands the keyboard back to the button that opens it again, and brings that button into view: at
  // the foot of a long step it is far above the screen.
  const close = () => {
    closeBrief();
    ignoreSecondTap();
    requestAnimationFrame(() => {
      const button = start.current;
      if (!button) return;
      button.focus({ preventScroll: true });
      const r = button.getBoundingClientRect();
      if (r.top > 90 && r.bottom < window.innerHeight - 24) return;
      if (lenis) lenis.scrollTo(button, { offset: -window.innerHeight / 4, duration: 0.8, immediate: wantsLessMotion(), force: true });
      else button.scrollIntoView({ block: "center" });
    });
  };

  return (
    <section ref={ref} id="contact" className="close-contact night section relative overflow-hidden">
      <div className="relative z-10 mx-auto w-full max-w-7xl text-center">
        <Eyebrow id="contact" className="text-paper/70" />
        <h2 className="close-headline font-display font-bold">
          <LineReveal inView lines={headline} />
        </h2>
        <p className="section-intro close-intro">
          <Intro stage={stage} />
        </p>
      </div>

      {/* the top of the moon is the top edge of this box, so it always clears the words above it */}
      <div className="relative mt-10 md:mt-12">
        <motion.div aria-hidden style={{ y: rise }} className="close-rise absolute -inset-x-5 top-0 sm:-inset-x-10">
          <MoonRise />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          {/* The button makes way for the brief it opens: over the card it was the loudest thing in the form, and the way out. */}
          <div className="close-start">
            {(stage === "new" || stage === "begun") && <StartBrief ref={start} stage={stage} />}
          </div>

          {/* (The box is what every button that opens the brief leads to. It's only there with a card in it: after a reload the
              browser would put the page back by an empty one, and that sits lower than where the visitor was.) */}
          <AnimatePresence mode="wait" initial={false}>
            {(stage === "open" || stage === "sent") && (
              <div key={stage} id="project-brief">
                {stage === "open" ? <Brief onClose={close} /> : <BriefSent />}
              </div>
            )}
          </AnimatePresence>

          <Ways stage={stage} />
          <p className="close-trust">
            <TrustLine className="text-[0.9375rem]" />
          </p>
        </div>
      </div>
    </section>
  );
}
