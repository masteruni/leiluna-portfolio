"use client";

import { ArrowRight, Check, Copy, X } from "lucide-react";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type Ref } from "react";
import { brief as briefOptions, founders, services, site } from "@/content/site";
import { useAnchor, useGoToBrief } from "@/lib/anchor";
import { clearBriefPrefill, peekBriefPrefill, setBriefOpen, useBriefOpen, useBriefVersion } from "@/lib/brief";
import { briefSubject, briefText, type BriefData } from "@/lib/message";
import { clearPicks, usePicks } from "@/lib/picks";
import { newKey, send } from "@/lib/send";
import { spark } from "@/lib/spark";
import { wantsLessMotion } from "@/lib/still";
import { track } from "@/lib/track";
import { isEmail, LIMITS } from "@/lib/validate";
import { Eyebrow, MoonPhase } from "./Eyebrow";
import { LineReveal } from "./LineReveal";
import { Magnetic } from "./Magnetic";
import { MoonRise } from "./MoonRise";
import { buttonClass, chipClass, SwapLabel } from "./ui";
import { TrustLine } from "./TrustLine";
import { CallLink } from "./CallLink";

const label = "text-[15px] text-paper/70";
const briefCopyLabels = [
  ["idle", "Copy the brief"],
  ["done", "Copied"],
] as const;
const sendLabels = [
  ["idle", "Send brief"],
  ["sending", "Sending…"],
  ["retry", "Try again"],
] as const;

const field =
  "w-full border-b border-paper/20 bg-transparent py-3 text-xl text-paper outline-none transition-colors placeholder:text-muted focus:border-brand focus-visible:outline-none! focus:shadow-[0_1px_0_0_var(--brand)]";
// A field's error eases in rather than popping (CSS @starting-style); reduced motion keeps only the fade.
const fieldError =
  "mt-2 text-sm text-accent transition-[opacity,translate] duration-200 ease-[var(--ease-out)] starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0";

// Single-choice chips; tapping the selected one again clears it. Picking one throws a little spark.
function Choice({ legend, options, value, onChange }: { legend: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={(e) => {
              if (value !== o) spark(e);
              onChange(value === o ? "" : o);
            }}
            className={chipClass(value === o, "paper", "md", "text-base!")}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const DRAFT_KEY = "leiluna:brief";
type Draft = Omit<BriefData, "pieces">; // (the pieces they picked are kept in lib/picks.ts)
const empty: Draft = { name: "", email: "", brand: "", link: "", needs: [], timeline: "", budget: "", message: "" };

// Where a send stands. "mailed": the site has no email service set up, so the brief was handed to the visitor's
// own email app instead (how the brief worked before the site could send).
type Sending = "idle" | "sending" | "sent" | "failed" | "busy" | "mailed";

// The brief is only mounted after a click, so it's safe to read storage during the first render.
function loadDraft(): Draft {
  let draft = empty;
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (raw) draft = { ...empty, ...(JSON.parse(raw) as Partial<Draft>) };
  } catch {}
  // Details handed over by another section ("I want this" on a format) are added on top of the draft.
  const p = peekBriefPrefill();
  if (p?.need && !draft.needs.includes(p.need)) draft = { ...draft, needs: [...draft.needs, p.need] };
  if (p?.message && !draft.message.includes(p.message)) draft = { ...draft, message: draft.message ? `${draft.message}\n\n${p.message}` : p.message };
  return draft;
}

// The brief's steps: short names for the progress bar and the Next button, and each step's question.
const STEPS = ["About you", "What you need", "Timing & budget", "Your story"];
const STEP_TITLES = ["Who are we talking to?", "What can we help with?", "When, and roughly how much?", "Tell us your story."];

// What the earlier steps came to, in four lines: read back before sending, and again once it has gone (then without the
// questions that were skipped, which it's too late to answer).
function ReadBack({ d, sent = false }: { d: Draft; sent?: boolean }) {
  return (
    <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5 text-[15px]">
      {[
        ["From", [d.name, d.brand].filter(Boolean).join(", ")],
        ["Needs", d.needs.join(", ")],
        ["Timeline", d.timeline],
        ["Budget", d.budget],
      ]
        .filter(([, v]) => v || !sent)
        .map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            {/* long names and brands wrap inside the card rather than running out of it */}
            <dd className={`min-w-0 [overflow-wrap:anywhere] ${v ? "text-paper/90" : "text-muted"}`}>{v || "Not set"}</dd>
          </div>
        ))}
    </dl>
  );
}

// The way out of the brief, in the corner of its card.
function CloseBrief({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onClick()}
      aria-disabled={disabled || undefined}
      className={buttonClass("outline", "md", "absolute right-4 top-3.5 z-10 h-11 max-sm:w-11 max-sm:px-0! sm:right-6 sm:top-6")}
    >
      <X aria-hidden className="size-5 sm:hidden" />
      <span className="max-sm:sr-only">
        Close<span className="sr-only"> the brief</span>
      </span>
    </button>
  );
}

// The brief has gone. This is the moment the whole page works toward, so it says so in the page's own terms: the
// moon that waxes through the section markers is full. It confirms where the reply will go and what was sent, and
// offers the one thing left to do. The card comes back into view (the last step was longer), and focus moves to the
// heading so keyboard and screen-reader users hear it.
function BriefSent({ d, onDone }: { d: Draft; onDone: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  // The second tap of a double tap on "Send brief" lands about here, and would close this before it was read.
  const settling = useRef(true);
  const goToBrief = useGoToBrief();
  useEffect(() => {
    const id = setTimeout(() => (settling.current = false), 600);
    title.current?.focus({ preventScroll: true });
    goToBrief({ stay: true, focus: false });
    return () => clearTimeout(id);
  }, [goToBrief]);
  const first = d.name.trim().split(/\s+/)[0];
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mt-12 w-full max-w-3xl overflow-hidden rounded-card border border-line bg-ink-2 p-6 text-left sm:p-12"
    >
      <MoonPhase lit={1} className="size-14 text-paper" />
      <h3 ref={title} tabIndex={-1} className="mt-6 font-display text-4xl font-semibold tracking-[-0.035em] outline-none sm:text-5xl">
        Brief sent.
      </h3>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-paper/70 [overflow-wrap:anywhere]">
        Thanks, {first}. It&apos;s with the studio now, and we&apos;ll reply to <span className="text-paper">{d.email.trim()}</span> within {site.replyTime}.
      </p>
      <ReadBack d={d} sent />
      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-paper/70">
          Want to talk sooner? <CallLink from="brief sent">Book a free 30-min call</CallLink>
        </p>
        <button type="button" onClick={() => !settling.current && onDone()} className={buttonClass("solid", "lg")}>
          Close
        </button>
      </div>
    </motion.div>
  );
}

// A short project brief, sent to the studio by the site itself (src/app/api/send/route.ts). The visitor is told
// plainly when it has gone, and when it hasn't: a failed send keeps everything they typed and offers another try,
// the text to copy, and their own email app. Whatever is typed is kept for the session, so an accidental reload
// doesn't wipe it.
function Brief({ onDone }: { onDone: () => void }) {
  const id = useId();
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const { name, email, brand, link, needs, timeline, budget, message } = draft;
  const set = <K extends keyof Draft>(key: K) => (value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setName = set("name"), setEmail = set("email"), setBrand = set("brand"), setLink = set("link"), setTimeline = set("timeline"), setBudget = set("budget"), setMessage = set("message");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState<Sending>("idle");
  const busy = sending === "sending";
  const [posted, setPosted] = useState<Draft>(empty); // the brief as it was sent, whatever happens to the form meanwhile
  const goToBrief = useGoToBrief();
  const website = useRef<HTMLInputElement>(null); // the field only bots fill in (see send.ts)

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {}
  }, [draft]);
  useEffect(clearBriefPrefill, []);

  const picks = usePicks();
  const data = useMemo<BriefData>(() => ({ ...draft, pieces: picks.map((p) => p.id) }), [draft, picks]);
  const body = useMemo(() => briefText(data), [data]);
  // Names this exact brief: sending it again unchanged (a retry) can never deliver it twice.
  const key = useMemo(() => (body ? newKey() : ""), [body]);
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(briefSubject(draft))}&body=${encodeURIComponent(body)}`;

  const toggle = (n: string) =>
    setDraft((d) => ({ ...d, needs: d.needs.includes(n) ? d.needs.filter((x) => x !== n) : [...d.needs, n] }));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${site.email}\n\n${body}`);
      track("Brief copied");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // Four short steps instead of one long form. Only a name and an email are required (the email is how the studio
  // replies), checked when leaving step 1 and again on send; every other step can be skipped.
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState<"" | "missing" | "invalid">("");
  // Marks what's missing on step 1, puts the cursor in the first field that needs fixing, and says if all is well.
  const aboutYouOk = () => {
    const noName = !name.trim();
    const badEmail = !email.trim() ? "missing" : !isEmail(email) ? "invalid" : "";
    setNameError(noName);
    setEmailError(badEmail);
    if (noName || badEmail) requestAnimationFrame(() => document.getElementById(noName ? `${id}-name` : `${id}-email`)?.focus());
    return !noName && !badEmail;
  };
  const moved = useRef(false); // only move focus after the visitor changes step, not when the brief first opens
  // True for half a second after the step changes. The button that moves on is in the same place on every step, so the
  // second press of a double click would skip a question, and on the third step send the brief without a word about the
  // project.
  const settling = useRef(false);
  const reduce = useReducedMotion();
  const last = STEPS.length - 1;

  const goTo = (n: number) => {
    if (busy || (n > 0 && step === 0 && !aboutYouOk())) return;
    setDir(n > step ? 1 : -1);
    moved.current = true;
    settling.current = true;
    setTimeout(() => (settling.current = false), 500);
    setStep(n);
    goToBrief({ stay: true, focus: false }); // each step starts at its question
    track("Brief step", { step: STEPS[n] });
  };
  // Focus follows the step, so keyboard and screen-reader users land on the new step's title. It's set as the
  // title mounts, since the new step only appears once the old one has animated out.
  const focusTitle = (el: HTMLHeadingElement | null) => {
    if (el && moved.current) {
      moved.current = false;
      el.focus({ preventScroll: true });
    }
  };

  if (sending === "sent") return <BriefSent d={posted} onDone={onDone} />;

  return (
    <motion.form
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      noValidate // (the site checks the fields itself, in its own words)
      // Holding Enter down doesn't run through the steps.
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.repeat && !(e.target instanceof HTMLTextAreaElement)) e.preventDefault();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || settling.current) return;
        // Enter in a field moves on to the next step; only the last step sends.
        if (step < last) return goTo(step + 1);
        if (!name.trim() || !isEmail(email)) {
          setDir(-1);
          setStep(0);
          aboutYouOk();
          return;
        }
        setPosted(draft);
        setSending("sending");
        // "Sending…" stays up for a moment however quick the answer, so the second tap of a double tap still lands on it
        // and not on whatever moves into its place.
        const moment = new Promise((done) => setTimeout(done, 700));
        Promise.all([send({ kind: "brief", ...data }, key, website.current?.value), moment]).then(([result]) => {
          if (result === "sent" || result === "unavailable") {
            track("Brief sent", { services: needs.length, timeline: timeline || "not set", budget: budget || "not set" });
          } else {
            track("Send failed", { form: "brief", why: result });
          }
          if (result === "sent") {
            // It has gone, so the saved draft goes too: opening the brief again starts a new one.
            try {
              sessionStorage.removeItem(DRAFT_KEY);
            } catch {}
            clearPicks();
            setSending("sent");
          } else if (result === "unavailable") {
            setSending("mailed");
            window.location.assign(mailto);
          } else {
            setSending(result);
          }
        });
      }}
      className="relative mx-auto mt-12 w-full max-w-5xl overflow-hidden rounded-card border border-line bg-ink-2 text-left lg:grid lg:grid-cols-[17rem_1fr]"
      aria-label="Project brief"
    >
      <CloseBrief onClick={onDone} disabled={busy} />
      {/* progress: a moon per step, waxing to full at the last; reached steps can be revisited */}
      <ol className="close-steps" aria-label="Brief steps">
        {STEPS.map((title, n) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => n !== step && goTo(n)}
              aria-current={n === step ? "step" : undefined}
              className="group flex min-h-11 min-w-11 items-center gap-3.5 max-lg:justify-center text-left text-base"
            >
              <MoonPhase lit={n <= step ? (n + 1) / STEPS.length : 0} className="relative size-6 text-paper" />
              <span className={`transition-colors max-lg:sr-only ${n === step ? "font-medium text-paper" : "text-paper/65 group-hover:text-paper"}`}>{title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="p-6 pt-5 sm:p-10 lg:p-12">
      <div className="min-h-[19rem]">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={reduce ? false : { opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[15px] text-paper/65 lg:sr-only">
              Step {step + 1} of {STEPS.length}
            </p>
            <h3 ref={focusTitle} tabIndex={-1} className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] outline-none max-lg:mt-2 sm:text-[2.75rem]">
              {STEP_TITLES[step]}
            </h3>

            {step === 0 && (
              <div className="mt-8 grid gap-8">
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${id}-name`} className={label}>
                      Your name
                    </label>
                    <input
                      id={`${id}-name`}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (e.target.value.trim()) setNameError(false);
                      }}
                      autoComplete="name"
                      maxLength={LIMITS.name}
                      aria-required="true"
                      aria-invalid={nameError || undefined}
                      aria-describedby={nameError ? `${id}-name-error` : undefined}
                      className={`${field} ${nameError ? "border-brand" : ""}`}
                      placeholder="Alex"
                    />
                    {nameError && (
                      <p id={`${id}-name-error`} role="alert" className={fieldError}>
                        Add your name so we know who we&apos;re talking to.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`${id}-email`} className={label}>
                      Your email
                    </label>
                    <input
                      id={`${id}-email`}
                      type="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError("");
                      }}
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={LIMITS.email}
                      aria-required="true"
                      aria-invalid={!!emailError || undefined}
                      aria-describedby={emailError ? `${id}-email-error` : undefined}
                      className={`${field} ${emailError ? "border-brand" : ""}`}
                      placeholder="you@yourbrand.com"
                    />
                    {emailError && (
                      <p id={`${id}-email-error`} role="alert" className={fieldError}>
                        {emailError === "missing" ? "Add your email so we can reply to you." : "Check your email address, it looks incomplete."}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${id}-brand`} className={label}>
                      Brand or company
                    </label>
                    <input
                      id={`${id}-brand`}
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      autoComplete="organization"
                      maxLength={LIMITS.brand}
                      className={field}
                      placeholder="Your brand"
                    />
                  </div>
                  <div>
                    <label htmlFor={`${id}-link`} className={label}>
                      Where can we see it? <span className="text-muted">(optional)</span>
                    </label>
                    <input
                      id={`${id}-link`}
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      autoComplete="url"
                      inputMode="url"
                      autoCapitalize="none"
                      maxLength={LIMITS.link}
                      className={field}
                      placeholder="@yourbrand or yourbrand.com"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <fieldset className="mt-8">
                <legend className="text-lg text-paper/70">Pick everything that applies. You can add more later.</legend>
                <div className="mt-5 flex flex-wrap gap-2">
                  {services.map((s) => {
                    const on = needs.includes(s.title);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={(e) => {
                          if (!on) spark(e);
                          toggle(s.title);
                        }}
                        className={chipClass(on, "brand", "md", "text-base! sm:px-5 sm:py-3")}
                      >
                        {s.title}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <div className="mt-8 grid gap-10">
                <Choice legend="Timeline" options={briefOptions.timelines} value={timeline} onChange={setTimeline} />
                <Choice legend="Budget" options={briefOptions.budgets} value={budget} onChange={setBudget} />
              </div>
            )}

            {step === 3 && (
              <div className="mt-8">
                <label htmlFor={`${id}-msg`} className={label}>
                  Tell us about your story
                </label>
                <textarea
                  id={`${id}-msg`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  maxLength={LIMITS.message}
                  className={`${field} resize-y`}
                  placeholder="Where you are now, where you want to be, and anything we should know."
                />
                {/* a quick read-back of the earlier steps before sending */}
                <ReadBack d={draft} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* A send that didn't go through: said plainly, next to the buttons that fix it. Nothing typed is lost. */}
      {step === last && (sending === "failed" || sending === "busy") && (
        <div role="alert" className="mt-8 text-[15px] leading-relaxed transition-opacity duration-200 ease-[var(--ease-out)] starting:opacity-0">
          <p className="font-medium text-accent">{sending === "busy" ? "That's a lot of tries in a row." : "We couldn't send your brief."}</p>
          <p className="mt-1 max-w-xl text-paper/70">
            {sending === "busy" ? "Give it a few minutes, then try again. " : "Nothing is lost: everything you wrote is still here. Try again, "}
            {sending === "busy" ? "Or copy" : "or copy"} the brief and send it to {site.email} yourself, or{" "}
            <a href={mailto} className="text-paper underline decoration-paper/30 underline-offset-4 hover:text-accent hover:decoration-accent">
              open it in your email app
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            aria-disabled={busy || undefined}
            className="min-h-11 min-w-11 text-[15px] text-paper/70 transition-colors hover:text-paper max-sm:self-center"
          >
            Back
          </button>
        ) : (
          <span className="max-sm:hidden" />
        )}
        {step < last ? (
          // A submit button, so Enter in a field moves on too (the form turns any submit before the last step into "next").
          <button
            type="submit"
            className={buttonClass("solid", "lg", "min-h-13 gap-3 px-7 text-base!")}
          >
            {step === 1 && !needs.length ? "Skip for now" : `Next: ${STEPS[step + 1]}`}
            <ArrowRight aria-hidden className="size-4" />
          </button>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={(e) => {
                spark(e);
                copy();
              }}
              className={buttonClass("outline", "lg", "min-h-13 text-base! max-sm:flex-1")}
            >
              <SwapLabel current={copied ? "done" : "idle"} labels={briefCopyLabels} />
            </button>
            <button
              type="submit"
              onClick={(e) => !busy && spark(e)}
              aria-disabled={busy || undefined}
              className={buttonClass("primary", "lg", `min-h-13 gap-3 px-7 text-base! max-sm:flex-1 ${busy ? "cursor-progress opacity-70" : ""}`)}
            >
              <SwapLabel current={busy ? "sending" : sending === "failed" || sending === "busy" ? "retry" : "idle"} labels={sendLabels} />
            </button>
          </div>
        )}
      </div>
      {step === last && sending !== "failed" && sending !== "busy" && (
        <p className="mt-6 text-sm text-paper/65" aria-live="polite">
          {sending === "mailed"
            ? `Your mail app should have opened with the brief filled in. If it didn't, copy the brief and send it to ${site.email}. We reply within ${site.replyTime}.`
            : `Goes straight to the studio. We reply within ${site.replyTime}.`}
        </p>
      )}
      {/* never shown to people; a bot that fills it in gives itself away (see src/lib/send.ts) */}
      <input ref={website} type="text" name="lu_extra" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      </div>
    </motion.form>
  );
}

// The main call to action, the same pill as the hero's "Start a project" at a larger size. It stands on the pink
// surface of the moon, so here it is moonlight white (the site's button for pink backgrounds) and turns pink on hover.
function StartButton({ ref, onClick }: { ref: Ref<HTMLButtonElement>; onClick: () => void }) {
  return (
    <Magnetic strength={0.2} className="inline-block">
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-expanded={false}
        aria-controls="project-brief"
        className="press group relative inline-flex h-18 items-center gap-7 overflow-hidden rounded-full bg-paper pl-9 pr-2.5 text-xl font-semibold tracking-[-0.01em] text-ink hover:text-on-brand sm:h-21 sm:gap-9 sm:pl-11 sm:pr-3 sm:text-2xl"
      >
        <span className="absolute inset-0 translate-y-full rounded-full bg-brand transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-y-0 group-focus-visible:translate-y-0" />
        <span className="relative">Start a project</span>
        <span className="relative grid size-13 place-items-center rounded-full bg-ink text-paper sm:size-15">
          <ArrowRight aria-hidden className="size-6 transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-0.5" />
        </span>
      </button>
    </Magnetic>
  );
}

// The two people a visitor will be writing to, with their faces large enough to recognise. Links to the founders
// section. Driven by `founders` in src/content/site.ts; it only shows once every founder has a photo.
function Founders() {
  const anchor = useAnchor();
  if (founders.some((f) => !f.photo)) return null;
  return (
    <Link href="/#founders" onClick={anchor} className="close-way group">
      <span className="flex shrink-0 -space-x-5">
        {founders.map((f) => (
          <span key={f.name} className="close-face">
            {/* the whole portrait, enlarged and slid so the face lands in the middle of the circle */}
            <Image
              src={f.photo!}
              alt=""
              width={360}
              height={540}
              sizes="230px"
              className="absolute left-1/2 top-1/2 h-auto max-w-none"
              style={{ width: `${f.face.zoom * 100}%`, translate: `${-f.face.x * 100}% ${-f.face.y * 100}%` }}
            />
          </span>
        ))}
      </span>
      <span>
        <span className="close-way-label">You work directly with</span>
        <span className="close-way-value">{founders.map((f) => f.name).join(" and ")}</span>
      </span>
    </Link>
  );
}

// The finale: the moon that has been waxing down the page rises, full width, and the one thing to do stands on it.
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const brief = useBriefOpen();
  const briefVersion = useBriefVersion();
  const goToBrief = useGoToBrief();
  const lenis = useLenis();
  const start = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  // The moon comes up a little as the section arrives. It stays put on touch screens and with reduced motion: that's
  // switched off in CSS (.close-rise), so the server's HTML and the browser's always match.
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

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      track("Email copied", { from: "contact" });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section ref={ref} id="contact" className="close-contact night section relative overflow-hidden">
      <div className="relative z-10 mx-auto w-full max-w-7xl text-center">
        <Eyebrow id="contact" className="text-paper/70" />
        <h2 className="close-headline font-display font-bold">
          <LineReveal
            inView
            lines={["Let’s build", "your brand."]}
          />
        </h2>
        <p className="section-intro mx-auto md:max-w-none">
          Tell us about your story. We&apos;ll reply within {site.replyTime} with ideas, not a sales script.
        </p>
      </div>

      {/* the top of the moon is the top edge of this box, so it always clears the words above it */}
      <div className="relative mt-10 md:mt-12">
        <motion.div aria-hidden style={{ y: rise }} className="close-rise absolute -inset-x-5 top-0 sm:-inset-x-10">
          <MoonRise />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl text-center">
          {/* The button makes way for the brief it opens: over the card it was the loudest thing in the form, and the way out. */}
          <div className="close-start">
            {!brief && (
              <StartButton
                ref={start}
                onClick={() => {
                  track("Start project", { from: "contact" });
                  setBriefOpen(true);
                  goToBrief();
                }}
              />
            )}
          </div>

          <div id="project-brief">
            <AnimatePresence>{brief && <Brief key={briefVersion} onDone={closeBrief} />}</AnimatePresence>
          </div>

          {/* who answers, and the two smaller ways in */}
          <div className="close-ways">
            <Founders />
            <p className="close-way">
              <span>
                <span className="close-way-label">Not sure where to start?</span>
                <CallLink from="contact" className="close-way-value">
                  Book a free 30-min call
                </CallLink>
              </span>
            </p>
            <div className="close-way">
              <span>
                <span className="close-way-label">Prefer email?</span>
                <a href={`mailto:${site.email}`} onClick={() => track("Email clicked", { from: "contact" })} className="close-way-value transition-colors hover:text-accent">
                  {site.email}
                </a>
              </span>
              <button
                type="button"
                aria-label={copied ? "Email copied" : "Copy email"}
                onClick={(e) => {
                  spark(e);
                  copy();
                }}
                className="press -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-paper/70 hover:text-paper"
              >
                {copied ? <Check aria-hidden className="size-5 text-accent" /> : <Copy aria-hidden className="size-5" />}
              </button>
            </div>
          </div>

          <TrustLine align="center" className="text-[15px]" />
        </div>
      </div>
    </section>
  );
}
