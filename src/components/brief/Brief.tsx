"use client";

import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { site } from "@/content/site";
import { useGoToBrief } from "@/lib/anchor";
import { backToBrief, briefGone, goToStep, LAST_STEP, sendBrief, useBrief } from "@/lib/brief";
import { asEmail, briefSubject, briefText, type BriefData } from "@/lib/message";
import { usePicks } from "@/lib/picks";
import { ignoreSecondTap } from "@/lib/secondTap";
import { spark } from "@/lib/spark";
import { useStill } from "@/lib/still";
import { track } from "@/lib/track";
import { isEmail } from "@/lib/validate";
import { buttonClass, SwapLabel } from "../ui";
import { answersOf, stepsOf } from "./answers";
import { CopyBox, useCopy } from "./copy";
import { Liked } from "./Liked";
import { AboutYou, TimingAndBudget, WhatYouNeed, YourGoals } from "./questions";
import { Steps } from "./Steps";
import { HandedOver, NotSent } from "./unsent";

const ease = [0.16, 1, 0.3, 1] as const;
const sendLabels = (what: string) =>
  [
    ["idle", `Send ${what}`],
    ["sending", "Sending…"],
    ["retry", "Try again"],
  ] as const;
const nothingWrong = { name: "", email: "", question: "" };

// The last request to open the brief that has been answered (see `asked` in lib/brief.ts).
let answered = 0;

// The project brief, sent to the studio by the site itself (src/app/api/send/route.ts): four short steps instead of one
// long form. Only a name and an email are needed (that's how the studio replies), asked for on the first step; every
// other one can be skipped. The visitor is told plainly when it has gone, and when it hasn't: then everything they typed
// is still there, with another try, their own email app and the text to copy. For someone who chose "Hiring for a role"
// it's a job post they're sending, and it's called that throughout.
export function Brief({ onClose }: { onClose: () => void }) {
  const id = useId();
  const { draft, step, sending, asked, question } = useBrief();
  const { role, name, email } = draft;
  const what = role ? "job post" : "brief";
  const picks = usePicks();
  const still = useStill();
  const goToBrief = useGoToBrief();
  const [dir, setDir] = useState(1);
  const busy = sending === "sending";
  const mailed = sending === "mailed";
  const failed = sending === "failed" || sending === "busy";

  const steps = stepsOf(role, question);
  const answers = answersOf(draft);
  const known = !!name.trim() && isEmail(email);
  // Someone who came straight to the last step (a question from the Questions section) is asked who they are last, and
  // sends from there.
  const [askLast, setAskLast] = useState(false);
  const sends = step === 0 ? askLast : step === LAST_STEP && known;
  const nextStep = step === LAST_STEP ? 0 : step + 1;
  const skips = (step === 1 || step === 2) && !answers[step];

  const data: BriefData = { ...draft, pieces: picks.map((p) => p.id) };
  const text = briefText(data);
  const website = useRef<HTMLTextAreaElement>(null); // the field only bots fill in (see send.ts)

  // ── Finding your way ──
  // The keyboard goes along with every step, and to the brief whenever a button asks for it: into the first field where
  // there's a mouse, to the question on a touch screen (a field would throw up the on-screen keyboard), in a window too low
  // to show both, and on steps without one. It's done as the new step appears, since that waits for the old one to leave.
  const arriving = useRef(false);
  const arrive = useCallback((el: HTMLElement | null) => {
    if (!el || !arriving.current) return;
    arriving.current = false;
    const field = window.matchMedia("(pointer: fine) and (min-height: 26rem)").matches ? el.querySelector<HTMLElement>("[data-first]") : null;
    (field ?? el.querySelector<HTMLElement>("h3"))?.focus({ preventScroll: true });
  }, []);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asked === answered) return;
    answered = asked;
    ignoreSecondTap();
    goToBrief({ stay: true, focus: false }); // (asked for on another page, it's only just there to go to)
    arriving.current = true;
    // (asked for on another step: the old one is still leaving, and the new one takes the keyboard as it appears)
    if (panel.current?.dataset.step === `${step}`) arrive(panel.current);
  }, [asked, step, arrive, goToBrief]);

  const goTo = (n: number) => {
    if (busy || (n > 0 && step === 0 && !askLast && !contactOk())) return;
    if (mailed) backToBrief();
    setDir(n > step ? 1 : -1);
    arriving.current = true;
    ignoreSecondTap();
    goToStep(n);
    // Each step starts at its question. An on-screen keyboard closes with the field it was for, and the page grows on the
    // way there, so then it's aimed again. (By a lot: the address bar of a phone comes and goes as well.)
    const aim = () => goToBrief({ stay: true, focus: false });
    const { innerHeight } = window;
    aim();
    window.addEventListener("resize", () => window.innerHeight > innerHeight * 1.2 && aim(), { signal: AbortSignal.timeout(1000) });
    track("Brief step", { step: steps[n].name });
  };

  // ── Checking and sending ──
  const nameField = useRef<HTMLInputElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  const words = useRef<HTMLTextAreaElement>(null);
  const [checked, setChecked] = useState(nothingWrong); // what was wrong when they last tried to go on
  const onEdit = (field: keyof typeof checked) => setChecked((w) => ({ ...w, [field]: "" }));
  const contactOk = () => {
    const wrong = {
      ...nothingWrong,
      name: name.trim() ? "" : "Add your name so we know who we’re talking to.",
      email: !email.trim() ? "Add your email so we can reply to you." : !isEmail(email) ? "Check your email address for a typo." : "",
    };
    setChecked(wrong);
    (wrong.name ? nameField : wrong.email ? emailField : null)?.current?.focus();
    return known;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (question && step === LAST_STEP && !draft.message.trim()) {
      setChecked({ ...nothingWrong, question: "Add your question so we can answer it." });
      return words.current?.focus();
    }
    if (!sends) {
      if (step === LAST_STEP) setAskLast(true);
      return goTo(nextStep);
    }
    if (known) sendBrief(data, website.current?.value);
    else contactOk();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter") return;
    if (e.target instanceof HTMLTextAreaElement) {
      if (e.metaKey || e.ctrlKey) e.currentTarget.requestSubmit();
      return;
    }
    if (e.repeat) return e.preventDefault(); // holding it down doesn't run through the steps
    if (!(e.target instanceof HTMLInputElement)) return;
    // Enter, and Next on a phone's keyboard, goes to the next field; from the last one, on to the next step.
    const fields = [...e.currentTarget.querySelectorAll<HTMLInputElement>("input")];
    const following = fields[fields.indexOf(e.target) + 1];
    if (!following) return;
    e.preventDefault();
    following.focus();
  };

  const subject = briefSubject(data);
  const [copied, copy] = useCopy();
  const copyBrief = async () => {
    if (await copy(asEmail(subject, text))) track("Brief copied");
  };

  const title = step === 0 && askLast ? "Who should we reply to?" : steps[step].title;

  return (
    <motion.form
      initial={{ opacity: 0, y: still ? 0 : 24 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      noValidate // (the site checks the fields itself, in its own words)
      onKeyDown={onKeyDown}
      onSubmit={submit}
      aria-label={role ? "Job post" : "Project brief"}
      className="brief-card"
    >
      <button
        type="button"
        onClick={() => !busy && onClose()}
        aria-disabled={busy || undefined}
        className={buttonClass("outline", "md", "absolute right-4 top-3.5 z-10 h-11 max-sm:w-11 max-sm:px-0! sm:right-6 sm:top-6 lg:short:top-5")}
      >
        <X aria-hidden className="size-5 sm:hidden" />
        <span className="max-sm:sr-only">
          Close<span className="sr-only"> the {what}</span>
        </span>
      </button>

      <Steps step={step} names={steps.map((s) => s.name)} answers={answers} onGo={goTo} />
      <Liked step={step} />

      <div className="brief-main">
        {mailed ? (
          <HandedOver
            what={what}
            subject={subject}
            text={text}
            onDone={() => briefGone(data)}
            onBack={() => {
              arriving.current = true;
              backToBrief();
            }}
          />
        ) : (
          <>
            <div className="brief-step-panel">
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={step}
                  data-step={step}
                  ref={(el) => {
                    panel.current = el;
                    arrive(el);
                  }}
                  role="group"
                  aria-labelledby={`${id}-title`}
                  initial={still ? { opacity: 0 } : { opacity: 0, x: dir * 28 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.3, ease } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  {/* (someone who came from "Ask about this" sees here that it's ticked: the steps beside it don't fit) */}
                  <p aria-hidden className="mb-1.5 text-[0.9375rem] text-paper/65 lg:hidden">
                    Step {step + 1} of {steps.length}
                    {step === 0 && answers[1] && `. Picked so far: ${answers[1]}`}
                  </p>
                  <h3 id={`${id}-title`} tabIndex={-1} className="brief-title font-display">
                    <span className="sr-only">
                      Step {step + 1} of {steps.length}.{step === 0 && answers[1] && ` Picked so far: ${answers[1]}.`}{" "}
                    </span>
                    {title}
                  </h3>
                  {step < LAST_STEP && (
                    <p className="mt-2 text-[1.0625rem] leading-snug text-paper/70">
                      {step === 0
                        ? `Only your name and email are needed.${role && !askLast ? " The job post comes next." : ""}`
                        : step === 1
                          ? "Pick everything that applies."
                          : "Skip what you’re not sure about."}
                    </p>
                  )}
                  <div className="brief-answers">
                    {step === 0 && <AboutYou nameRef={nameField} emailRef={emailField} wrong={checked} onEdit={onEdit} last={askLast} />}
                    {step === 1 && <WhatYouNeed titleId={`${id}-title`} />}
                    {step === 2 && <TimingAndBudget titleId={`${id}-title`} />}
                    {step === LAST_STEP && <YourGoals titleId={`${id}-title`} wordsRef={words} wrong={checked.question} onEdit={() => onEdit("question")} />}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {sends && failed && <NotSent what={what} subject={subject} text={text} busy={sending === "busy"} />}

            <div className="brief-buttons">
              {(step > 0 || askLast) && (
                <button type="button" onClick={() => goTo(step > 0 ? step - 1 : LAST_STEP)} aria-disabled={busy || undefined} className="brief-back">
                  Back
                </button>
              )}
              {/* where the answer will go, at the last moment a slip in the address can still be seen */}
              {sends && !failed && (
                <p className="brief-note">
                  We’ll reply to <span className="text-paper">{email.trim() || "you"}</span> within {site.replyTime}.{" "}
                  <button type="button" onClick={copyBrief} className="brief-link">
                    {copied === "copied" ? "Copied" : `Copy the ${what}`}
                  </button>
                </p>
              )}
              {sends ? (
                <button
                  type="submit"
                  onClick={(e) => !busy && spark(e)}
                  aria-disabled={busy || undefined}
                  className={buttonClass("primary", "lg", `brief-next brief-send ${busy ? "cursor-progress opacity-70" : ""}`)}
                >
                  <SwapLabel current={busy ? "sending" : failed ? "retry" : "idle"} labels={sendLabels(what)} />
                </button>
              ) : (
                // A submit button, so Enter in the last field moves on too.
                <button type="submit" className={buttonClass("solid", "lg", "brief-next")}>
                  {skips ? (
                    "Skip for now"
                  ) : (
                    <span>
                      Next<span className="max-[23.75rem]:sr-only">: {steps[nextStep].name}</span>
                    </span>
                  )}
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              )}
            </div>
          </>
        )}
        {copied === "blocked" && <CopyBox text={asEmail(subject, text)} className="mt-5" />}
        <span role="status" className="sr-only">
          {busy ? `Sending your ${what}` : copied === "copied" ? "Copied" : ""}
        </span>
        {/* never shown to people; a bot that fills it in gives itself away (see src/lib/send.ts) */}
        <textarea ref={website} name="lu_extra" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      </div>
    </motion.form>
  );
}
