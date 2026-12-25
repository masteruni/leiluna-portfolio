"use client";

import { useSyncExternalStore } from "react";
import { mailto, orbitSubject, orbitText } from "./message";
import { newKey, send } from "./send";
import { track } from "./track";
import { recall, remember } from "./visit";

// The Free Orbit Check (a free feed audit): a short form any button on the page can open. What's typed in it and how
// sending it went are kept here, so closing it by accident loses nothing.
type State = {
  open: boolean;
  handle: string;
  email: string;
  // "sent": the site delivered it. "mailed": no email service is set up, so it was handed to the visitor's own email app.
  stage: "idle" | "sending" | "sent" | "mailed" | "failed" | "busy";
};
const initial: State = { open: false, handle: "", email: "", stage: "idle" };

const KEY = "leiluna:audit";
let state: State | null = null; // null until read from the device
const listeners = new Set<() => void>();
const read = () => (state ??= { ...initial, ...recall<Pick<State, "handle" | "email">>(KEY) });
function write(change: Partial<State>) {
  state = { ...read(), ...change };
  remember(KEY, state.handle || state.email ? { handle: state.handle, email: state.email } : null);
  listeners.forEach((l) => l());
}

export const openOrbitCheck = () => write({ open: true });
export const closeOrbitCheck = () => write({ open: false });
// Whatever was said about the last try was about the request as it was then. One that's on its way can't be changed.
export const editOrbitCheck = (change: Partial<Pick<State, "handle" | "email">>) => {
  if (read().stage !== "sending") write({ ...change, stage: "idle" });
};
export const orbitCheckStage = (stage: State["stage"]) => write({ stage });

let last = { text: "", key: "" }; // names this exact request, so a second try can never deliver it twice
export async function sendOrbitCheck(handle: string, website?: string) {
  const email = read().email.trim();
  const text = orbitText(handle, email);
  if (last.text !== text) last = { text, key: newKey() };
  write({ handle: `@${handle}`, stage: "sending" });
  const result = await send({ kind: "orbit", handle, email }, last.key, website);
  if (result === "sent" || result === "unavailable") track("Orbit Check sent");
  else track("Send failed", { form: "orbit check", why: result });
  write({ stage: result === "unavailable" ? "mailed" : result });
  if (result === "unavailable") window.location.assign(mailto(orbitSubject(handle), text));
}

export const useOrbitCheck = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => initial,
  );
