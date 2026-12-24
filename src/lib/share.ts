"use client";

import { useState, type MouseEvent } from "react";
import { spark } from "./spark";
import { track } from "./track";

export type Shared = "idle" | "copied" | "shared";

// Shares an address: the phone's own share sheet where there is one, otherwise the link is copied. `state` says which it
// was for two seconds, so the button can say so too. Without `url` it shares the address in the address bar.
export function useShare({ title, text, url, what }: { title: string; text?: string; url?: string; what: string }) {
  const [state, setState] = useState<Shared>("idle");
  const share = async (e: MouseEvent<HTMLButtonElement>) => {
    spark(e);
    const link = new URL(url ?? window.location.href, window.location.href).href;
    try {
      if (typeof navigator.share === "function" && navigator.canShare?.({ url: link })) {
        await navigator.share({ title, text, url: link });
        track("Shared", { what, how: "share sheet" });
        setState("shared");
      } else {
        await navigator.clipboard.writeText(link);
        track("Shared", { what, how: "link copied" });
        setState("copied");
      }
    } catch {
      // The person closed the share sheet: nothing to report.
      return;
    }
    window.setTimeout(() => setState("idle"), 2000);
  };
  return [state, share] as const;
}
