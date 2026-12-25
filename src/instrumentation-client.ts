import { leaveStep } from "@/lib/steps";

// Next calls this as it sets off for another page, just before that page gets its step in the browser's history.
export function onRouterTransitionStart(_url: string, type: "push" | "replace" | "traverse") {
  if (type !== "traverse") leaveStep();
}
