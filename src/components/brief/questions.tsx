"use client";

import Link from "next/link";
import { useState, type Ref } from "react";
import { brief as options, founders, services } from "@/content/site";
import { editBrief, useBrief, useForEmployers } from "@/lib/brief";
import { useRoving } from "@/lib/roving";
import { spark } from "@/lib/spark";
import { track } from "@/lib/track";
import { LIMITS } from "@/lib/validate";
import { chipClass } from "../ui";
import { Field, FieldError, fieldLabel, fieldLine } from "./Field";

// What each step of the brief asks. The answers are in lib/brief.ts, so they're kept whatever happens to the form. The
// fields of a step that can send are locked while it does: what's typed then wouldn't go with it.

export function AboutYou({ nameRef, emailRef, wrong, onEdit, last }: {
  nameRef: Ref<HTMLInputElement>;
  emailRef: Ref<HTMLInputElement>;
  wrong: { name: string; email: string }; // what to fix, if anything
  onEdit: (field: "name" | "email") => void;
  last: boolean; // the only thing left to ask, so its last field sends
}) {
  const { draft, sending } = useBrief();
  const { name, email, brand, link } = draft;
  const locked = sending === "sending";
  return (
    <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 short:gap-y-5">
      <Field
        ref={nameRef}
        data-first
        label="Your name"
        value={name}
        onChange={(e) => {
          editBrief({ name: e.target.value });
          if (wrong.name) onEdit("name");
        }}
        readOnly={locked}
        error={wrong.name}
        autoComplete="name"
        enterKeyHint="next"
        maxLength={LIMITS.name}
        placeholder="Alex"
      />
      <Field
        ref={emailRef}
        label="Your email"
        type="email"
        inputMode="email"
        value={email}
        onChange={(e) => {
          editBrief({ email: e.target.value });
          if (wrong.email) onEdit("email");
        }}
        readOnly={locked}
        error={wrong.email}
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="next"
        maxLength={LIMITS.email}
        placeholder="you@yourbrand.com"
      />
      <Field
        label="Brand or company"
        optional
        value={brand}
        onChange={(e) => editBrief({ brand: e.target.value })}
        readOnly={locked}
        autoComplete="organization"
        enterKeyHint="next"
        maxLength={LIMITS.brand}
        placeholder="Your brand"
      />
      <Field
        label="Your Instagram or website"
        optional
        value={link}
        onChange={(e) => editBrief({ link: e.target.value })}
        readOnly={locked}
        autoComplete="url"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint={last ? "send" : "next"}
        maxLength={LIMITS.link}
        placeholder="@yourbrand or yourbrand.com"
      />
    </div>
  );
}

// The five services, as many as apply, and set apart from them the choice of someone who isn't starting a project but
// filling a job. That one asks where the job post is, and points to the pages about the two of them for employers (unless
// that's where they are). Someone who came to send a job post is asked for that first, and what it covers after it.
export function WhatYouNeed({ titleId }: { titleId: string }) {
  const { needs, role, roleLink } = useBrief().draft;
  const [jobFirst] = useState(role); // (as they arrived: it doesn't change places under the finger that presses it)
  const forEmployers = useForEmployers();
  const roving = useRoving(services.length);
  const chip = (on: boolean) => chipClass(on, "brand", "md", "text-base! sm:px-5 sm:py-3 short:sm:py-2.5");
  const offered = (
    <>
      {jobFirst && (
        <p id={`${titleId}-covers`} className={`${fieldLabel} mb-3`}>
          What it covers
        </p>
      )}
      <div role="toolbar" aria-labelledby={jobFirst ? `${titleId}-covers` : titleId} className="flex flex-wrap gap-2" {...roving.row}>
        {services.map((s, i) => {
          const on = needs.includes(s.title);
          return (
            <button
              key={s.id}
              type="button"
              {...roving.stop(i)}
              aria-pressed={on}
              onClick={(e) => {
                if (!on) spark(e);
                editBrief({ needs: on ? needs.filter((n) => n !== s.title) : [...needs, s.title] });
              }}
              className={chip(on)}
            >
              {s.title}
            </button>
          );
        })}
      </div>
    </>
  );
  return (
    <>
      {!jobFirst && offered}
      <div className="brief-role">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            aria-pressed={role}
            onClick={(e) => {
              if (!role) spark(e);
              editBrief({ role: !role });
            }}
            className={chip(role)}
          >
            {options.role}
          </button>
          {role && !forEmployers && (
            <Link href="/hire" onClick={() => track("Hiring", { from: "brief" })} className="brief-link brief-role-more text-[0.9375rem]">
              Meet {founders.map((f) => f.name).join(" and ")}
            </Link>
          )}
        </div>
        {role && (
          <div className="brief-role-more w-full">
            <Field
              data-first={jobFirst || undefined}
              label="Link to the job post"
              optional
              value={roleLink}
              onChange={(e) => editBrief({ roleLink: e.target.value })}
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              maxLength={LIMITS.roleLink}
              placeholder="Paste it here"
            />
          </div>
        )}
      </div>
      {jobFirst && offered}
    </>
  );
}

// Pick-one chips; pressing the chosen one again clears it. Picking one throws a little spark.
function Choice({ label, options, value, onChange, id }: { label: string; options: string[]; value: string; onChange: (v: string) => void; id: string }) {
  const roving = useRoving(options.length, Math.max(options.indexOf(value), 0));
  return (
    <div>
      <p id={id} className={fieldLabel}>
        {label}
      </p>
      <div role="toolbar" aria-labelledby={id} className="mt-3 flex flex-wrap gap-2" {...roving.row}>
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            {...roving.stop(i)}
            aria-pressed={value === o}
            onClick={(e) => {
              if (value !== o) spark(e);
              onChange(value === o ? "" : o);
            }}
            className={chipClass(value === o, "paper", "md", "text-base!")}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

// (Nobody fills a job from a price list, so a job post is only asked for the time.)
export function TimingAndBudget({ titleId }: { titleId: string }) {
  const { timeline, budget, role } = useBrief().draft;
  return (
    <div className="grid gap-8 short:gap-6">
      <Choice id={`${titleId}-when`} label="Timeline" options={options.timelines} value={timeline} onChange={(v) => editBrief({ timeline: v })} />
      {!role && <Choice id={`${titleId}-budget`} label="Budget" options={options.budgets} value={budget} onChange={(v) => editBrief({ budget: v })} />}
    </div>
  );
}

export function YourGoals({ titleId, wordsRef, wrong, onEdit }: { titleId: string; wordsRef: Ref<HTMLTextAreaElement>; wrong: string; onEdit: () => void }) {
  const { draft, question, sending } = useBrief();
  const { message, role } = draft;
  return (
    <div className="brief-goals">
      <label htmlFor={`${titleId}-words`} className={fieldLabel}>
        {question ? (
          "Your question"
        ) : (
          <>
            A few lines is plenty <span className="text-muted">(optional)</span>
          </>
        )}
      </label>
      <textarea
        ref={wordsRef}
        id={`${titleId}-words`}
        data-first
        value={message}
        onChange={(e) => {
          editBrief({ message: e.target.value });
          if (wrong) onEdit();
        }}
        readOnly={sending === "sending"}
        aria-required={question}
        aria-invalid={!!wrong || undefined}
        aria-describedby={wrong ? `${titleId}-wrong` : undefined}
        rows={3}
        maxLength={LIMITS.message}
        className={`${fieldLine} brief-words resize-y`}
        placeholder={
          question
            ? "Ask us anything about working together."
            : role
              ? "For example: what the job covers, and the hours."
              : "For example: we post twice a week, hardly anyone sees it, and we want more bookings."
        }
      />
      {wrong && <FieldError id={`${titleId}-wrong`}>{wrong}</FieldError>}
    </div>
  );
}
