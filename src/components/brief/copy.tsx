"use client";

import { useId, useState } from "react";
import { fieldLabel } from "./Field";

// Copies a text and says how that went, for two seconds: "copied". Some browsers (inside other apps, most often) won't
// let a page copy: then it's "blocked", and the text should be there to copy by hand (CopyBox).
export function useCopy() {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setState("blocked");
      return false;
    }
    setState("copied");
    window.setTimeout(() => setState((s) => (s === "copied" ? "idle" : s)), 2000);
    return true;
  };
  return [state, copy] as const;
}

const select = (el: HTMLTextAreaElement | null) => {
  el?.focus({ preventScroll: true });
  el?.select();
  el?.scrollIntoView({ block: "nearest" });
};

export function CopyBox({ text, className = "" }: { text: string; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={fieldLabel}>
        Your browser didn&apos;t let us copy it. Here&apos;s the text, already selected.
      </label>
      <textarea
        ref={select}
        id={id}
        readOnly
        rows={5}
        value={text}
        className="mt-3 block w-full resize-y scroll-mb-6 rounded-media border border-paper/50 bg-transparent p-4 text-base leading-relaxed text-paper/90"
      />
    </div>
  );
}
