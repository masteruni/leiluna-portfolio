"use client";

import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useCallback, type MouseEvent } from "react";
import { wantsLessMotion } from "./still";

// The element of the page the visitor is on. Next keeps the page they came from in the document, hidden, so the same id
// can be there twice.
export const onPage = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0) ?? null;

// Where a link to a section lands: the start of its words, so its headline is at the top of the screen and not half a
// screen of empty space. A section can name another place with data-land (the Library: its filters).
const landing = (section: HTMLElement) => section.querySelector<HTMLElement>("[data-land], .section-head") ?? section;

// Links like "/#work" normally jump. On the homepage this glides to the section with Lenis instead and still updates the
// URL hash; the keyboard goes along, to the section's headline. On any other page the link navigates as usual.
export function useAnchor() {
  const lenis = useLenis();
  const pathname = usePathname();

  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const href = e.currentTarget.getAttribute("href") ?? "";
      const hash = href.startsWith("/#") ? href.slice(1) : href.startsWith("#") ? href : null;
      if (!hash || pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const section = onPage(hash);
      if (!section) return;
      e.preventDefault();
      // (a frame later: a menu that closes with the same press lets go of the page first)
      requestAnimationFrame(() => {
        const target = landing(section);
        const calm = wantsLessMotion();
        // (html's scroll-padding leaves the room for the header)
        if (lenis) lenis.scrollTo(target, { duration: 1.4, immediate: calm, force: true });
        else target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
        const heading = [...section.querySelectorAll("h2")].find((el) => el.getClientRects().length > 0) ?? section;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      });
      history.replaceState(null, "", hash);
    },
    [lenis, pathname],
  );
}

// Glides to the project brief once it has opened, until its card sits just under the header: every button that opens it
// ends here, and so does each of its steps. The keyboard goes along: into the first field where there is a keyboard and
// mouse, to the step's title on a touch screen (a field would throw up the on-screen keyboard).
// `stay` leaves the page where it is if the card is already in place; `focus: false` leaves the keyboard alone.
export function useGoToBrief() {
  const lenis = useLenis();
  return useCallback(
    ({ stay = false, focus = true }: { stay?: boolean; focus?: boolean } = {}) =>
      requestAnimationFrame(() => {
        const target = onPage("#project-brief") ?? onPage("#contact");
        if (!target) return;
        if (focus) {
          const field = target.querySelector<HTMLElement>(window.matchMedia("(pointer: fine)").matches ? "form input" : "form h3");
          field?.focus({ preventScroll: true });
        }
        const top = target.getBoundingClientRect().top;
        if (stay && top > 80 && top < window.innerHeight / 4) return;
        // (html's scroll-padding leaves the room for the header)
        if (lenis) lenis.scrollTo(target, { duration: stay ? 0.8 : 1.6, immediate: wantsLessMotion(), force: true });
        else target.scrollIntoView({ behavior: wantsLessMotion() ? "auto" : "smooth" });
      }),
    [lenis],
  );
}
