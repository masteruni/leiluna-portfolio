"use client";

import type Lenis from "lenis";
import { useLenis } from "lenis/react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, type MouseEvent } from "react";
import { openBriefFor, useForEmployers } from "./brief";
import { leaveStep } from "./steps";
import { wantsLessMotion } from "./still";

// The element of the page the visitor is on. Next keeps the page they came from in the document, hidden, so the same id
// can be there twice.
export const onPage = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0) ?? null;

// Where a link to a section lands: the start of its words, so its headline is at the top of the screen and not half a
// screen of empty space. A section can name another place with data-land (the Library: its filters).
const landing = (section: HTMLElement) => section.querySelector<HTMLElement>("[data-land], .section-head") ?? section;

// Glides there, until it sits just under the header (html's scroll-padding leaves the room). Lenis notices a new page's
// height a moment late, so it measures first: on arrival from a short page, a 404, it would stop near the top.
function glide(lenis: Lenis | undefined, target: HTMLElement, duration: number) {
  const calm = wantsLessMotion();
  if (!lenis) return target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  lenis.resize();
  lenis.scrollTo(target, { duration, immediate: calm, force: true });
}

// Puts the section in the address (or takes it out: the top of the page) as a step of its own, so Back returns to where
// the link was pressed. Pressing the same link again adds nothing.
function addStep(hash: string, pressed: Element | null) {
  if (window.location.hash === hash) return;
  leaveStep(pressed);
  window.history.pushState(null, "", window.location.pathname + window.location.search + hash);
}

// Held with a click to open a link in a new tab or window: such a click is left to the browser.
export const newTab = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

// Links like "/#work" normally jump. On the homepage this glides to the section with Lenis instead, and the address and
// Back work as they do for any link; the keyboard goes along, to the section's headline. On any other page the link
// navigates as usual, except to the contact section, which nearly every page ends with. One that is only a "#proof" stays
// on its own page. A link to the page the visitor is already on (the logo on the homepage) goes to the top of it.
export function useAnchor() {
  const lenis = useLenis();
  const pathname = usePathname();
  const toTop = useToTop();

  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (newTab(e)) return;
      const href = e.currentTarget.getAttribute("href") ?? "";
      if (href === pathname) {
        e.preventDefault();
        requestAnimationFrame(toTop);
        return addStep("", e.currentTarget);
      }
      const own = href.startsWith("#");
      const hash = own ? href : href.startsWith("/#") ? href.slice(1) : null;
      if (!hash || (!own && pathname !== "/" && hash !== "#contact")) return;
      const section = onPage(hash);
      if (!section) return;
      e.preventDefault();
      // (a frame later: a menu that closes with the same press lets go of the page first)
      requestAnimationFrame(() => {
        glide(lenis, landing(section), 1.4);
        const heading = [...section.querySelectorAll("h2")].find((el) => el.getClientRects().length > 0) ?? section;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      });
      addStep(hash, e.currentTarget);
    },
    [lenis, pathname, toTop],
  );
}

// "Back to top": the page glides up, and the keyboard goes along: the next press of Tab starts there.
export function useToTop() {
  const lenis = useLenis();
  return useCallback(() => {
    const calm = wantsLessMotion();
    if (lenis) lenis.scrollTo(0, { duration: 1.6, immediate: calm });
    else window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    const main = onPage("#main");
    if (!main) return;
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  }, [lenis]);
}

// Glides to the project brief once it has opened, until its card sits just under the header: every button that opens it
// ends here, and so does each of its steps. The keyboard goes along: into the first field where there is a keyboard and
// mouse, to the step's title on a touch screen (a field would throw up the on-screen keyboard) and in a window so low, or
// zoomed in so far, that the field would be below it.
// `stay` leaves the page where it is if the card is already in place; `focus: false` leaves the keyboard alone.
export function useGoToBrief() {
  const lenis = useLenis();
  return useCallback(
    ({ stay = false, focus = true }: { stay?: boolean; focus?: boolean } = {}) => {
      const pressed = document.activeElement; // (a frame later the keyboard is in the brief)
      requestAnimationFrame(() => {
        const target = onPage("#project-brief") ?? onPage("#contact");
        if (!target) return;
        const top = target.getBoundingClientRect().top;
        // (from far away it's a jump like any link to a section, and Back returns from it)
        if (!stay && Math.abs(top) > window.innerHeight) addStep("#contact", pressed);
        if (focus) {
          const field = target.querySelector<HTMLElement>(window.matchMedia("(pointer: fine) and (min-height: 26rem)").matches ? "form input" : "form h3");
          field?.focus({ preventScroll: true });
        }
        if (stay && top > 80 && top < window.innerHeight / 4) return;
        glide(lenis, target, stay ? 0.8 : 1.6);
      });
    },
    [lenis],
  );
}

// Every "Start a project" and "Let's talk": opens the brief and goes to it (on the pages for employers it asks for a job
// post). Nearly every page ends with one; from a page without it (a 404) this leads to the homepage's, which is open on
// arrival.
// For a link's or a button's onClick. `replace`: the new page takes the place of the open menu in the browser's history.
export function useStartProject({ replace = false } = {}) {
  const goToBrief = useGoToBrief();
  const forEmployers = useForEmployers();
  const router = useRouter();
  return useCallback(
    (e: MouseEvent) => {
      if (newTab(e)) return;
      e.preventDefault();
      openBriefFor(forEmployers);
      if (onPage("#contact")) goToBrief();
      else if (replace) router.replace("/#contact");
      else router.push("/#contact");
    },
    [goToBrief, forEmployers, router, replace],
  );
}
