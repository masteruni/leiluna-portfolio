// A button label that changes with state ("Copy email" → "Copied") without the button changing size: every label
// sits in the same grid cell, so the button keeps the width of the longest, and the current one crossfades in. Screen
// readers only hear the current one.
export function SwapLabel<K extends string>({ current, labels }: { current: K; labels: readonly (readonly [K, string])[] }) {
  return (
    <span className="grid">
      {labels.map(([key, text]) => (
        <span
          key={key}
          aria-hidden={current !== key}
          className={`col-start-1 row-start-1 transition-opacity duration-200 ease-[var(--ease-out)] ${current === key ? "opacity-100" : "opacity-0"}`}
        >
          {text}
        </span>
      ))}
    </span>
  );
}
