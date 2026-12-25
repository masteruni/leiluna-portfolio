import { brief, services } from "@/content/site";
import type { Draft } from "@/lib/brief";
import type { BriefData } from "@/lib/message";

// The brief's four steps: their short names, and the question each one asks. The last is put in the terms of whoever is
// answering: someone with a project, with a question, or filling a job.
export const stepsOf = (role: boolean, question = false) => [
  { name: "About you", title: "Who are we talking to?" },
  { name: "What you need", title: "What can we help with?" },
  // (what a job pays is for the employer to say, and it's in their post)
  role ? { name: "Timing", title: "When do you need someone?" } : { name: "Timing & budget", title: "When, and roughly how much?" },
  question
    ? { name: "Your question", title: "What would you like to know?" }
    : role
      ? { name: "The role", title: "Tell us about the role." }
      : { name: "Your goals", title: "What do you want to change?" },
];

const list = (...parts: (string | false)[]) => parts.filter(Boolean).join(", ");

// What each step came to, in a few words: beside the steps while it's being filled in, and read back at the end. Both have
// room for two lines, so the link comes last: it can be cut short without hiding what was picked.
export const answersOf = (b: Draft | BriefData) => [
  list(b.name.trim(), b.brand.trim()),
  list(b.role && brief.role, ...services.map((s) => b.needs.includes(s.title) && s.short), b.role && b.roleLink.trim().replace(/^https?:\/\/(www\.)?/, "")),
  list(b.timeline, !b.role && b.budget),
  b.message.trim(),
];
