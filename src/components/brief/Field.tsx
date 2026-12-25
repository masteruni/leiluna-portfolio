"use client";

import { useId, type ComponentProps } from "react";

export const fieldLabel = "text-[0.9375rem] text-paper/75";
// No box, only a line along the bottom. It's half as strong as the text, where the site's other hairlines are a tenth:
// nothing else says there's something to fill in here. (The outline stays in high-contrast mode, which drops the pink line.)
export const fieldLine =
  "block w-full rounded-none border-b border-paper/50 bg-transparent py-3 text-xl text-paper transition-colors placeholder:text-muted focus:border-brand focus-visible:outline-hidden! focus:shadow-[0_1px_0_0_var(--brand)] aria-invalid:border-brand short:py-2.5";

type Props = { label: string; optional?: boolean; error?: string } & Omit<ComponentProps<"input">, "id" | "className">;

// A line to fill in, for the brief and the free audit. Its error is read out as it appears and stays tied to the field.
export function Field({ label, optional, error, ...input }: Props) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label} {optional && <span className="text-muted">(optional)</span>}
      </label>
      <input
        id={id}
        aria-required={!optional}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={fieldLine}
        {...input}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

// What to fix in a field, under it. It eases in rather than popping (CSS @starting-style); reduced motion keeps only the
// fade.
export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 text-sm text-accent transition-[opacity,translate] duration-200 ease-[var(--ease-out)] starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
    >
      {children}
    </p>
  );
}
