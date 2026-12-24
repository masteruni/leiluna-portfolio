"use client";

import { useRef, type RefObject } from "react";
import type { Industry, Work } from "@/content/library";
import { useRoving } from "@/lib/roving";
import { spark } from "@/lib/spark";
import { MoonPhase } from "../Eyebrow";
import { industriesFor, kindsFor, piecesIn, tabs, type Tab, type View } from "./view";

const ELSE = "else"; // "Something else", the last answer of a picker

// One of the two pickers: the browser's own <select>, laid over a label of ours. So it opens as the list people know on
// their phone, a keyboard and a screen reader know what to do with it, and it still looks like the rest of the page. Once
// something is chosen it's filled, shows the choice, and the cross at its end undoes it.
function Picker<T extends string>({ name, any, value, options, onPick, other, onOther }: {
  name: string;
  any: string; // the first option: no choice
  value: T | null;
  options: readonly (readonly [T, number])[];
  onPick: (value: T | null) => void;
  other?: boolean; // "Something else" is chosen
  onOther?: () => void;
}) {
  const select = useRef<HTMLSelectElement>(null);
  const chosen = other ? "Something else" : value;
  return (
    <div className="library-pick" data-on={chosen ? "" : undefined}>
      <span aria-hidden className="library-pick-label">
        {chosen ?? name}
      </span>
      <select
        ref={select}
        data-lenis-prevent
        aria-label={name}
        value={other ? ELSE : (value ?? "")}
        onChange={(e) => (e.target.value === ELSE ? onOther?.() : onPick((e.target.value || null) as T | null))}
      >
        <option value="">{any}</option>
        {options.map(([option, n]) => (
          <option key={option} value={option}>
            {option} ({n})
          </option>
        ))}
        {onOther && <option value={ELSE}>Something else</option>}
      </select>
      {chosen ? (
        <button
          type="button"
          aria-label={`Clear ${name.toLowerCase()}: ${chosen}`}
          onClick={() => {
            onPick(null);
            select.current?.focus({ preventScroll: true }); // (the cross goes away)
          }}
          className="library-pick-clear"
        />
      ) : (
        <span aria-hidden className="library-pick-arrow" />
      )}
    </div>
  );
}

// The bar that narrows the Library down: a tab for each format, then the kind of work and the industry. It follows along
// under the header while the pieces scroll (on a phone only the tabs do, there's no room for more).
export function FilterBar({ view, saved, asking, onTab, onKind, onIndustry, onOther, onSkip, tabsRef }: {
  view: View;
  saved: number; // how many picks
  asking: boolean; // "Something else" is chosen as the industry
  onTab: (tab: Tab) => void;
  onKind: (kind: Work | null) => void;
  onIndustry: (industry: Industry | null) => void;
  onOther: () => void;
  onSkip: () => void;
  tabsRef: RefObject<HTMLDivElement | null>;
}) {
  // Your picks are only a tab once there are any.
  const shown = tabs.filter((t) => t.id !== "picks" || saved > 0 || view.tab === "picks");
  const { row, stop } = useRoving(shown.length, shown.findIndex((t) => t.id === view.tab));
  // The pickers look through the whole library while the picks are showing.
  const within: View = view.tab === "picks" ? { ...view, tab: "all" } : view;

  return (
    <div className="library-bar sticky-below-header">
      <a
        href="#library-pieces"
        onClick={(e) => {
          e.preventDefault();
          onSkip();
        }}
        className="library-skip"
      >
        Skip to the pieces
      </a>
      <div ref={tabsRef} role="tablist" aria-label="Format" {...row} className="library-tabs sticky-below-header">
        {shown.map((t, i) => {
          const n = t.id === "picks" ? saved : piecesIn({ ...within, tab: t.id }).length;
          const nothing = !n && t.id !== "picks";
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`library-tab-${t.id}`}
              aria-controls="library-pieces"
              aria-selected={view.tab === t.id}
              aria-disabled={nothing || undefined}
              onClick={(e) => {
                if (nothing || view.tab === t.id) return;
                spark(e);
                onTab(t.id);
              }}
              className="library-tab"
              data-tab={t.id}
              {...stop(i)}
            >
              {t.id === "picks" && <MoonPhase key={saved} lit={saved ? 1 : 0} className="library-tab-moon" />}
              {"short" in t ? (
                <>
                  <span className="library-tab-long">{t.label}</span>
                  <span className="library-tab-short">{t.short}</span>
                </>
              ) : (
                <span className="library-tab-name">{t.label}</span>
              )}{" "}
              <span className="library-tab-count">{n}</span>
            </button>
          );
        })}
      </div>
      <div className="library-picks">
        <Picker name="Kind of work" any="Every kind of work" value={view.kind} options={kindsFor(within)} onPick={onKind} />
        <Picker name="Industry" any="Every industry" value={view.industry} options={industriesFor(within)} onPick={onIndustry} other={asking} onOther={onOther} />
      </div>
    </div>
  );
}
