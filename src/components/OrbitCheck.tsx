"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent, type RefObject } from "react";
import { orbitSubject, orbitText } from "@/lib/message";
import { closeOrbitCheck, editOrbitCheck, openOrbitCheck, orbitCheckStage, sendOrbitCheck, useOrbitCheck } from "@/lib/orbitCheck";
import { useOverlay } from "@/lib/overlay";
import { ignoreSecondTap } from "@/lib/secondTap";
import { useStill } from "@/lib/still";
import { isEmail, LIMITS, normalizeHandle } from "@/lib/validate";
import { Field } from "./brief/Field";
import { HandedOver, NotSent } from "./brief/unsent";
import { Moon } from "./MoonArt";
import { buttonClass, SwapLabel } from "./ui";

const sendLabels = [
  ["idle", "Get my free audit"],
  ["sending", "Sending…"],
  ["retry", "Try again"],
] as const;

// The Free Orbit Check: an Instagram handle and an email, sent to the studio by the site itself, the same way as
// the project brief (src/app/api/send/route.ts). The visitor is told plainly when the request has gone and when it
// hasn't. If the site has no email service set up, it falls back to opening their own email app with the request
// written out. Opened from the hero and after Selected work.
export function OrbitCheck() {
  const { open } = useOrbitCheck();
  const dialog = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const handleField = useRef<HTMLInputElement>(null);
  // With a mouse the cursor is in the first field at once. On a touch screen that would throw up the keyboard, so the
  // title takes the focus and the visitor sees the whole form first.
  const mouse = useSyncExternalStore(noChange, hasMouse, () => false);
  useOverlay(dialog, { open, name: "audit", onClose: closeOrbitCheck, onReopen: openOrbitCheck, focus: mouse ? handleField : title });
  return <AnimatePresence>{open && <Dialog dialog={dialog} title={title} handleField={handleField} />}</AnimatePresence>;
}
const noChange = () => () => {};
const hasMouse = () => window.matchMedia("(pointer: fine)").matches;

// Keeps the layer in the part of the screen the on-screen keyboard leaves free, with the button in sight right above it.
// (On Android the page itself gets smaller; iPhones only say so through visualViewport.)
function useAboveKeyboard(layer: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const seen = window.visualViewport;
    const el = layer.current;
    if (!seen || !el) return;
    const fit = () => {
      if (seen.scale > 1.01) return; // zoomed in with two fingers, which moves the same numbers
      el.style.top = `${seen.offsetTop}px`;
      el.style.height = `${seen.height}px`;
      const field = el.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
      const send = el.querySelector("button[type=submit]");
      if (!field || !send) return;
      // …unless the field being filled in would have to leave the screen for it
      const both = send.getBoundingClientRect().bottom - field.getBoundingClientRect().top;
      (both < seen.height - 48 ? send : field).scrollIntoView({ block: "end" });
    };
    seen.addEventListener("resize", fit);
    seen.addEventListener("scroll", fit);
    return () => {
      seen.removeEventListener("resize", fit);
      seen.removeEventListener("scroll", fit);
    };
  }, [layer]);
}

function Dialog({ dialog, title, handleField }: {
  dialog: RefObject<HTMLDivElement | null>;
  title: RefObject<HTMLHeadingElement | null>;
  handleField: RefObject<HTMLInputElement | null>;
}) {
  const { handle, email, stage } = useOrbitCheck();
  const still = useStill();
  const layer = useRef<HTMLDivElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  const website = useRef<HTMLTextAreaElement>(null); // the field only bots fill in
  const [wrong, setWrong] = useState({ handle: "", email: "" });
  const busy = stage === "sending";
  const account = normalizeHandle(handle) ?? "";
  const subject = orbitSubject(account);
  const text = orbitText(account, email.trim());
  useAboveKeyboard(layer);

  // (the second tap of a double tap would land on the dark around the card and close it again, or put the keyboard up)
  useEffect(ignoreSecondTap, []);

  // Once it has gone, keyboard and screen-reader users land on the good news. (And on the title above the form, back from
  // "Now press send in your email app": the button they pressed there is gone.)
  const was = useRef(stage);
  useEffect(() => {
    if (stage !== was.current && (stage === "sent" || was.current === "mailed")) title.current?.focus();
    was.current = stage;
  }, [stage, title]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = {
      handle: account ? "" : handle.trim() ? "That doesn’t look like an Instagram handle. Try @yourbrand." : "Add your Instagram handle.",
      email: isEmail(email) ? "" : email.trim() ? "Check your email address for a typo." : "Add your email so we can send your fixes.",
    };
    setWrong(next);
    if (next.handle || next.email) {
      if (stage !== "idle") orbitCheckStage("idle"); // what the last try came to no longer matters
      (next.handle ? handleField : emailField).current?.focus();
      return;
    }
    sendOrbitCheck(account, website.current?.value);
  };

  // A press on the dark around the card closes it: the whole press, so letting go there after selecting some text
  // doesn't, and never halfway through sending.
  const pressed = useRef(false);
  const outside = (e: MouseEvent) => !dialog.current?.contains(e.target as Node);

  return (
    <motion.div
      className="over-night fixed inset-0 z-[96] bg-ink/92 text-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <div
        ref={layer}
        data-lenis-prevent // (the page behind is held still, but this scrolls when it's taller than the screen)
        className="close-audit"
        onPointerDown={(e) => (pressed.current = outside(e))}
        onPointerUp={(e) => (pressed.current &&= outside(e))}
        onClick={(e) => pressed.current && outside(e) && !busy && closeOrbitCheck()}
      >
        <div className="close-audit-room">
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-title"
            className="close-audit-card"
            initial={{ opacity: 0, y: still ? 0 : 16, scale: still ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div aria-hidden className="close-orbit" />
            <button
              type="button"
              onClick={closeOrbitCheck}
              className={buttonClass("outline", "md", "absolute right-5 top-5 z-10 h-11 bg-ink-2 max-sm:w-11 max-sm:px-0! sm:right-7 sm:top-7")}
            >
              <X aria-hidden className="size-5 sm:hidden" />
              <span className="max-sm:sr-only">
                Close<span className="sr-only"> the free audit</span>
              </span>
            </button>

            {/* (once it's with their email app, what to do there is the title) */}
            {stage !== "mailed" && (
              <>
                {/* it has gone: the moon that waxes through the page's section markers is full */}
                {stage === "sent" && <Moon phase="full" halo={0.7} sizes="80px" className="mb-6 w-20" />}
                <h2 id="audit-title" ref={title} tabIndex={-1} className="close-audit-title font-display">
                  {stage === "sent" ? "Request sent." : "Free audit"}
                </h2>
              </>
            )}

            {stage === "sent" ? (
              <>
                <p className="mt-4 text-lg leading-relaxed text-paper/75 [overflow-wrap:anywhere]">
                  We’ll look at @{account} and send 3 fixes to <span className="text-paper">{email.trim()}</span> within 48 hours.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <button type="button" onClick={closeOrbitCheck} className={buttonClass("solid", "lg", "min-h-13 px-9 text-base!")}>
                    Done
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editOrbitCheck({ handle: "" });
                      requestAnimationFrame(() => handleField.current?.focus());
                    }}
                    className="brief-link text-[0.9375rem]"
                  >
                    Ask for another account
                  </button>
                </div>
              </>
            ) : stage === "mailed" ? (
              <div className="close-audit-mailed">
                <HandedOver titleId="audit-title" what="request" subject={subject} text={text} onDone={() => orbitCheckStage("sent")} onBack={() => orbitCheckStage("idle")} />
              </div>
            ) : (
              <form
                noValidate // (the site checks the fields itself, in its own words)
                onSubmit={submit}
                onKeyDown={(e) => {
                  // Enter, and Next on a phone's keyboard, goes from the first field to the second.
                  if (e.key !== "Enter" || e.target !== handleField.current) return;
                  e.preventDefault();
                  emailField.current?.focus();
                }}
                className="relative"
              >
                <p className="close-audit-promise">3 fixes for your Instagram, sent to you within 48 hours.</p>
                <div className="close-audit-fields">
                  <Field
                    ref={handleField}
                    label="Your Instagram"
                    value={handle}
                    onChange={(e) => {
                      editOrbitCheck({ handle: e.target.value });
                      if (wrong.handle) setWrong((w) => ({ ...w, handle: "" }));
                    }}
                    readOnly={busy}
                    onBlur={() => account && handle !== `@${account}` && editOrbitCheck({ handle: `@${account}` })}
                    error={wrong.handle}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="@yourbrand"
                  />
                  <Field
                    ref={emailField}
                    label="Your email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="send"
                    value={email}
                    onChange={(e) => {
                      editOrbitCheck({ email: e.target.value });
                      if (wrong.email) setWrong((w) => ({ ...w, email: "" }));
                    }}
                    readOnly={busy}
                    error={wrong.email}
                    maxLength={LIMITS.email}
                    placeholder="you@yourbrand.com"
                  />
                </div>
                {(stage === "failed" || stage === "busy") && <NotSent what="request" subject={subject} text={text} busy={stage === "busy"} />}
                <button
                  type="submit"
                  aria-disabled={busy || undefined}
                  className={buttonClass("primary", "lg", `close-audit-send ${busy ? "cursor-progress opacity-70" : ""}`)}
                >
                  <SwapLabel current={busy ? "sending" : stage === "idle" ? "idle" : "retry"} labels={sendLabels} />
                </button>
                {/* never shown to people; a bot that fills it in gives itself away (see src/lib/send.ts) */}
                <textarea ref={website} name="lu_extra" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
              </form>
            )}
            <span role="status" className="sr-only">
              {busy ? "Sending your request" : ""}
            </span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
