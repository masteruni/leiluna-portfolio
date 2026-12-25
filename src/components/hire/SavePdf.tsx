"use client";

import { Printer } from "lucide-react";
import type { MouseEvent } from "react";
import { ignoreSecondTap } from "@/lib/secondTap";

// Opens the browser's print window, where the page is a CV on one or two sheets of white paper (the print rules in hire.css)
// to save as a PDF or print. The pictures further down may not have loaded yet, so it waits for them, but not for long.
async function save(e: MouseEvent<HTMLButtonElement>) {
  ignoreSecondTap(); // (or it opens twice)
  const pictures = [...(e.currentTarget.closest(".hire")?.querySelectorAll("img") ?? [])];
  pictures.forEach((img) => (img.loading = "eager"));
  await Promise.race([Promise.all(pictures.map((img) => img.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 3000))]);
  window.print();
}

export function SavePdf() {
  return (
    <button type="button" onClick={save} className="hire-quiet">
      <Printer aria-hidden className="size-4" />
      Save as PDF
    </button>
  );
}
