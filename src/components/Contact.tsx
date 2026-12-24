"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/content/site";
import { useGoToBrief } from "@/lib/anchor";
import { setBriefOpen, useBriefStage, type Stage } from "@/lib/brief";
import { wantsLessMotion } from "@/lib/still";
import { track } from "@/lib/track";
import { Brief } from "./brief/Brief";
import { BriefSent } from "./brief/BriefSent";
import { StartBrief } from "./brief/StartBrief";
import { Ways } from "./brief/Ways";
import { Eyebrow } from "./Eyebrow";
import { LineReveal } from "./LineReveal";
import { MoonRise } from "./MoonRise";
import { TrustLine } from "./TrustLine";

const intro: Record<Stage, string> = {
  new: `Four short steps, and only your name and email are needed. We reply within ${site.replyTime} with ideas, not a sales script.`,
  open: `Four short steps, and only your name and email are needed. We reply within ${site.replyTime} with ideas, not a sales script.`,
  begun: `Your answers are still here. Only your name and email are needed, and we reply within ${site.replyTime} with ideas, not a sales script.`,
  sent: `Your brief is with us. We reply within ${site.replyTime} with ideas, not a sales script.`,
};

// The finale: the moon that has been waxing down the page rises, full width, and the one thing to do stands on it. The
// brief (components/brief/) opens in its place; after sending, the people who have it stand there instead.
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const stage = useBriefStage();
  const goToBrief = useGoToBrief();
  const lenis = useLenis();
  const start = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  // The moon comes up a little as the section arrives. It stays put on touch screens and with less motion: that's switched
  // off in CSS (.close-rise), so the server's HTML and the browser's always match.
  const rise = useTransform(scrollYProgress, [0, 1], [220, 0]);

  // Closing the brief hands the keyboard back to the button that opens it again, and brings that button into view: at
  // the foot of a long step it is far above the screen.
  const closeBrief = () => {
    setBriefOpen(false);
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
          <LineReveal inView lines={["Let’s build", "your brand."]} />
        </h2>
        <p className="section-intro close-intro">{intro[stage]}</p>
      </div>

      {/* the top of the moon is the top edge of this box, so it always clears the words above it */}
      <div className="relative mt-10 md:mt-12">
        <motion.div aria-hidden style={{ y: rise }} className="close-rise absolute -inset-x-5 top-0 sm:-inset-x-10">
          <MoonRise />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          {/* The button makes way for the brief it opens: over the card it was the loudest thing in the form, and the way out. */}
          <div className="close-start">
            {(stage === "new" || stage === "begun") && (
              <StartBrief
                ref={start}
                begun={stage === "begun"}
                onOpen={() => {
                  track("Start project", { from: "contact" });
                  setBriefOpen(true);
                  goToBrief();
                }}
              />
            )}
          </div>

          <div id="project-brief">
            <AnimatePresence mode="wait" initial={false}>
              {stage === "open" ? <Brief key="brief" onClose={closeBrief} /> : stage === "sent" ? <BriefSent key="sent" /> : null}
            </AnimatePresence>
          </div>

          <Ways sent={stage === "sent"} />
          <p className="close-trust">
            <TrustLine className="text-[15px]" />
          </p>
        </div>
      </div>
    </section>
  );
}
