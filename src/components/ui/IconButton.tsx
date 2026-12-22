import type { ButtonHTMLAttributes, ReactNode } from "react";

// A round, hairline button holding a single glyph or icon (previous/next arrows). It needs an `aria-label`,
// since there's no visible text.
// While it's `disabled` it does nothing but stays focusable (aria-disabled), so stepping to the last item with the
// keyboard doesn't drop the visitor's place on the page.

type Props = { label: string; className?: string; children: ReactNode } & Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "children" | "aria-label"
>;

export function IconButton({ label, className = "", children, type = "button", disabled, onClick, ...rest }: Props) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className={`grid size-11 place-items-center rounded-full border border-line ${disabled ? "cursor-default opacity-30" : "press hover:border-paper/60"} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
