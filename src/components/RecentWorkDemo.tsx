"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { brands, recent } from "@/content/recent";
import { fixtures, type RecentData } from "@/content/recent.fixtures";

const modes = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["many", "24 pieces"],
] as const;

// For `next dev` only, plain chrome and no part of the design: a switch at the foot of the homepage that shows Recent work
// with test data instead of ours (or put ?data=worst, empty, one or many in the address). RecentWork.tsx loads it.
export default function RecentWorkDemo({ onData }: { onData: (data: RecentData) => void }) {
  const asked = useSearchParams().get("data") ?? "";
  const mode = fixtures[asked] ? asked : "demo";
  useEffect(() => onData(fixtures[mode] ?? { brands, recent }), [mode, onData]);
  const choose = (m: string) => {
    const url = new URL(window.location.href);
    if (m === "demo") url.searchParams.delete("data");
    else url.searchParams.set("data", m);
    window.history.replaceState(null, "", url);
  };
  return (
    <div
      role="group"
      aria-label="Recent work test data (development only)"
      className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 gap-0.5 rounded-full bg-[#e5e5e5] p-1 font-sans text-xs text-[#222] shadow-lg"
    >
      {modes.map(([m, label]) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => choose(m)} className={`rounded-full px-3 py-1.5 ${mode === m ? "bg-white shadow" : ""}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
