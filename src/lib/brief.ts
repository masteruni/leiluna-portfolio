"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { brief as choices, services } from "@/content/site";
import { briefSubject, briefText, mailto, type BriefData } from "./message";
import { clearPicks } from "./picks";
import { newKey, send } from "./send";
import { track } from "./track";
import { isEmail } from "./validate";
import { recall, remember } from "./visit";

// The project brief in the contact section: whether it's open, what's in it so far, how far the visitor got, how sending
// it went, and the one they've sent. It lives here and not in the form, so any section can open it with something filled
// in, and is kept for the visit (sessionStorage), so a reload, another page or closing it by accident loses nothing.

export type Draft = Omit<BriefData, "pieces">; // (the pieces they picked are kept in lib/picks.ts)
type Progress = { draft: Draft; step: number };

type State = Progress & {
  open: boolean;
  asked: number; // counts the times a button asked for the brief, so it knows to take the keyboard
  question: boolean; // opened to ask something, so the last step asks for that
  // Where a send stands. "mailed": the site has no email service set up, so the brief was handed to the visitor's own
  // email app instead.
  sending: "idle" | "sending" | "failed" | "busy" | "mailed";
  sent: BriefData | null;
  justSent: boolean; // on this very page, so its confirmation makes an entrance
  cleared: Progress | null; // what "Start over" cleared, for "Undo"
};

export const LAST_STEP = 3;
const blank: Draft = { name: "", email: "", brand: "", link: "", needs: [], role: false, roleLink: "", timeline: "", budget: "", message: "" };
const initial: State = { draft: blank, step: 0, open: false, asked: 0, question: false, sending: "idle", sent: null, justSent: false, cleared: null };

const DRAFT = "leiluna:brief";
const SENT = "leiluna:brief-sent";

let state: State | null = null; // null until read from the device
const listeners = new Set<() => void>();

function read() {
  if (!state) {
    const { step = 0, ...draft } = recall<Draft & { step: number }>(DRAFT) ?? {};
    const last = recall<BriefData>(SENT);
    const sent = last && { ...blank, pieces: [], ...last };
    state = { ...initial, step, draft: stillOffered({ ...nextAfter(sent), ...draft }), sent };
  }
  return state;
}
// An answer kept from before the choices in site.ts were last changed is let go: no button would show it or take it back,
// and the studio would never get it (the route only passes on what's in site.ts).
const stillOffered = (d: Draft): Draft => ({
  ...d,
  needs: d.needs.filter((n) => services.some((s) => s.title === n)),
  timeline: choices.timelines.includes(d.timeline) ? d.timeline : "",
  budget: choices.budgets.includes(d.budget) ? d.budget : "",
});
function write(change: Partial<State>) {
  state = { ...read(), ...change };
  if (change.draft || change.step !== undefined) remember(DRAFT, hasBegun(state) ? { ...state.draft, step: state.step } : null);
  if (change.sent) remember(SENT, change.sent);
  listeners.forEach((l) => l());
}

// Whether there's anything in the brief worth coming back to. What it opens with doesn't count: a job post has the role
// ticked, and often a service with it, and after one has been sent the next starts with the same name and address.
const hasBegun = ({ draft: d, sent }: State) =>
  (!d.role && d.needs.length > 0) ||
  !!(d.roleLink || d.timeline || d.budget || d.message) ||
  (["name", "email", "brand", "link"] as const).some((k) => d[k] && d[k] !== sent?.[k]);
const nextAfter = (sent: BriefData | null): Draft => (sent ? { ...blank, name: sent.name, email: sent.email, brand: sent.brand, link: sent.link } : blank);

// A half-done brief opens on the step they left, a new one on the first.
const stepLeft = () => (hasBegun(read()) ? read().step : 0);
// One that was handed to their email app opens as a form again: what's added to it from here isn't in that email.
const open = (to: Progress, question = false) =>
  write({ ...to, question, open: true, asked: read().asked + 1, cleared: null, ...(read().sending === "mailed" && { sending: "idle" }) });

export const closeBrief = () => write({ open: false });
// For a button that names neither, "Let's talk": a job post on the pages for employers, a project everywhere else. One
// that's half done stays what it is, and so does a question they began to type.
export function openBriefFor(employers: boolean) {
  if (!hasBegun(read())) return openBriefWith({ role: employers });
  const { draft, step, question } = read();
  open({ draft, step }, question && !!draft.message.trim());
}

export type BriefPrefill = {
  need?: string; // the title of a service, ticked for them
  message?: string; // words added to what they've written
  role?: boolean; // whether they're hiring for a role, or starting a project
  question?: boolean; // they have a question, which the last step asks for
};
export function openBriefWith({ need, message, role, question }: BriefPrefill) {
  const d = { ...(hasBegun(read()) ? read().draft : nextAfter(read().sent)) }; // (one nobody has begun starts afresh)
  if (need && !d.needs.includes(need)) d.needs = [...d.needs, need];
  if (message && !d.message.includes(message)) d.message = d.message ? `${d.message}\n\n${message}` : message;
  if (role !== undefined) d.role = role;
  // A job post goes straight to where it's asked for, if we already know who they are.
  const step = question ? LAST_STEP : role && d.name.trim() && isEmail(d.email) ? 1 : stepLeft();
  open({ draft: d, step }, question);
}

// (what's on its way can't be changed)
export const editBrief = (change: Partial<Draft>) => {
  if (read().sending !== "sending") write({ draft: { ...read().draft, ...change } });
};
export const goToStep = (step: number) => write({ step });

export function startOver() {
  const { draft, step, sent } = read();
  write({ draft: nextAfter(sent), step: 0, sending: "idle", cleared: { draft, step } });
}
export const undoStartOver = () => write({ ...read().cleared, cleared: null });

// It has gone: the answers and the picks went with it, and the contact section says so for the rest of the visit.
export function briefGone(data: BriefData) {
  clearPicks();
  write({ sent: data, justSent: true, draft: nextAfter(data), step: 0, open: false, sending: "idle", cleared: null });
}
// Whether its confirmation still has to be announced. Only the first to ask is told so: a page kept in the background has a
// contact section as well.
export function announceSent() {
  const news = read().justSent;
  if (news) write({ justSent: false });
  return news;
}
// Back to the form, after the brief was handed to their email app.
export const backToBrief = () => write({ sending: "idle" });

// Sends the brief to the studio (src/app/api/send/route.ts). `website` is the field only bots fill in (see send.ts).
let last = { text: "", key: "" }; // names this exact brief, so a second try can never deliver it twice
export async function sendBrief(data: BriefData, website?: string) {
  if (read().sending === "sending") return;
  const text = briefText(data);
  if (last.text !== text) last = { text, key: newKey() };
  write({ sending: "sending" });
  const result = await send({ kind: "brief", ...data }, last.key, website);
  if (result === "sent" || result === "unavailable") {
    track("Brief sent", { services: data.needs.length, timeline: data.timeline || "not set", budget: data.role ? "not asked" : data.budget || "not set", role: data.role });
  } else {
    track("Send failed", { form: "brief", why: result });
  }
  if (result === "sent") return briefGone(data);
  write({ sending: result === "unavailable" ? "mailed" : result });
  if (result === "unavailable") window.location.assign(mailto(briefSubject(data), text));
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
export const useBrief = () => useSyncExternalStore(subscribe, read, () => initial);

// What stands on the moon in the contact section: the brief itself, or the way into it.
export type Stage = "new" | "open" | "begun" | "sent";
const stage = (s: State): Stage => (s.open ? "open" : hasBegun(s) ? "begun" : s.sent ? "sent" : "new");
export const useBriefStage = () => useSyncExternalStore(subscribe, () => stage(read()), (): Stage => "new");
// The pages for employers ask for a job post first, all others for a project.
export const isForEmployers = (path: string) => path.startsWith("/hire");
export const useForEmployers = () => isForEmployers(usePathname());
// Whether the words around the brief speak of a job post or of a project: what the page asks for, and from the first answer
// on what the visitor has made of it. (Only for small parts: whatever uses this is drawn again at every change of page, in
// the pages kept in the background too.)
const isJobPost = (s: State) => (stage(s) === "sent" ? !!s.sent?.role : s.draft.role);
export function useAsksForJob(at: Stage) {
  const theirs = useSyncExternalStore(subscribe, () => isJobPost(read()), () => false);
  const forEmployers = useForEmployers();
  return at === "new" ? forEmployers : theirs;
}
