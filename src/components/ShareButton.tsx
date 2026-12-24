"use client";

import { sharedWords, useShare } from "@/lib/share";
import { SwapLabel, buttonClass } from "./ui";

// Share a page: the native share sheet on phones, "copy link" everywhere else. (Without `url`, the current page.)
export function ShareButton({ title, text, url, what = "case study", label = "Share this case study", className = "" }: {
  title: string;
  text?: string;
  url?: string;
  what?: string; // for the analytics
  label?: string;
  className?: string;
}) {
  const [state, share] = useShare({ title, text, url, what });
  const labels = [
    ["idle", label],
    ["copied", "Link copied"],
    ["shared", "Shared"],
  ] as const;
  return (
    <>
      <button type="button" onClick={share} aria-label={label} className={buttonClass("outline", "md", className)}>
        <SwapLabel current={state} labels={labels} />
      </button>
      <span role="status" className="sr-only">
        {sharedWords[state]}
      </span>
    </>
  );
}
