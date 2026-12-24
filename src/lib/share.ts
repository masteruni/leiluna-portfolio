"use client";

import { useState, type MouseEvent } from "react";
import { spark } from "./spark";
import { track } from "./track";

export type Shared = "idle" | "copied" | "shared";

// Copies the link. Where a browser won't let a page write to the clipboard, the link is shown, to be copied by hand.
async function copy(link: string): Promise<Shared> {
  try {
    await navigator.clipboard.writeText(link);
    return "copied";
  } catch {
    window.prompt("Copy this link:", link);
    return "idle";
  }
}
// The share sheet. Closing it again is an answer too; if it fails for another reason they still get the link.
async function send(data: ShareData & { url: string }): Promise<Shared> {
  try {
    await navigator.share(data);
    return "shared";
  } catch (err) {
    return err instanceof DOMException && err.name === "AbortError" ? "idle" : copy(data.url);
  }
}

// Shares an address: the share sheet on phones and tablets, where that's how people send things; elsewhere the link is
// copied, ready to paste. `state` says which it was for two seconds, so the button can say so too. Without `url` it shares
// the address in the address bar.
export function useShare({ title, text, url, what }: { title: string; text?: string; url?: string; what: string }) {
  const [state, setState] = useState<Shared>("idle");
  const share = async (e: MouseEvent<HTMLButtonElement>) => {
    spark(e);
    const link = new URL(url ?? window.location.href, window.location.href).href;
    const sheet = window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ url: link });
    const done = sheet ? await send({ title, text, url: link }) : await copy(link);
    if (done === "idle") return;
    track("Shared", { what, how: done === "shared" ? "share sheet" : "link copied" });
    setState(done);
    window.setTimeout(() => setState("idle"), 2000);
  };
  return [state, share] as const;
}

// What a screen reader hears once it's done.
export const sharedWords: Record<Shared, string> = { idle: "", copied: "Link copied", shared: "Shared" };
