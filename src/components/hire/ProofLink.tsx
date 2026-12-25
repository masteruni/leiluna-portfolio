"use client";

import type { ReactNode } from "react";
import { useAnchor } from "@/lib/anchor";

// From a role's first screen down to the work, on the same page: it glides there, and Back returns.
export function ProofLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href="#proof" onClick={useAnchor()} className={className}>
      {children}
    </a>
  );
}
