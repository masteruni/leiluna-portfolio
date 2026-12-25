"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useLenis } from "lenis/react";
import { projects } from "@/content/projects";
import { founders, profileLinks, services, site } from "@/content/site";
import { newTab, onPage, useAnchor, useStartProject } from "@/lib/anchor";
import { useAsksForJob, useBriefStage } from "@/lib/brief";
import { leaveOverlay, useOverlay } from "@/lib/overlay";
import { backInPlace } from "@/lib/steps";
import { useTheme } from "@/lib/theme";
import { useActiveSection } from "@/lib/useActiveSection";
import { useOver } from "@/lib/useOver";
import { track } from "@/lib/track";
import { CallLink } from "./CallLink";
import { MoonPhase } from "./Eyebrow";
import { FoundersLine } from "./FoundersLine";
import { Magnetic } from "./Magnetic";
import { Mark } from "./Mark";
import { Moon } from "./MoonArt";
import { MotionToggle } from "./MotionToggle";
import { ThemeToggle } from "./ThemeToggle";
import { textLink } from "./ui";

// `about` is the line beside each name in the menu, read from the site's own content.
const links = [
  { href: "/#work", id: "work", label: "Work", about: projects.map((p) => p.client).join(", ") },
  { href: "/#library", id: "library", label: "Library", about: "Reels, videos and graphics" },
  { href: "/#services", id: "services", label: "Services", about: services.map((x) => x.short).join(", ") },
  // "Studio" is the people: it goes to the founders (the studio statement sits right under the hero anyway)
  { href: "/#founders", id: "founders", label: "Studio", about: founders.map((f) => f.name).join(" and ") },
  { href: "/#contact", id: "contact", label: "Contact", about: `We reply within ${site.replyTime}` },
];
const ids = links.map((l) => l.id);
// The round buttons beside the menu.
const tool = "relative grid size-11 place-items-center rounded-full text-paper press duration-300 hover:text-accent";
// The header's two pills, one of them bright: the menu, or, from the width where the sections are beside it (68.75rem, see
// loader.css), the way to reach us. While it's open, the menu again: that's the way out.
// (forced-colors: Windows' high contrast leaves out the fills and the rings, so there they get a border, and the menu's two
// lines a color.)
const pill = "h-11 items-center whitespace-nowrap rounded-full text-[0.9375rem] font-medium ring-1 ring-inset press duration-300 hover:bg-brand hover:text-on-brand hover:ring-brand forced-colors:border";
const line = "absolute left-0 top-[5px] block h-[1.5px] w-full rounded-full bg-current transition-[translate,rotate] duration-300 ease-[var(--ease-out)] forced-colors:bg-[ButtonText]";
const bright = "bg-paper text-ink ring-paper";
const quiet = "bg-ink/85 text-paper ring-paper/15";
const brightOnWide = "min-[68.75rem]:bg-paper min-[68.75rem]:text-ink min-[68.75rem]:ring-paper";
const quietOnWide = "min-[68.75rem]:bg-ink/85 min-[68.75rem]:text-paper min-[68.75rem]:ring-paper/15";

// What the menu's main button opens: a project, or on the pages for employers a job post. One they've begun stays what it is.
function StartWords() {
  const stage = useBriefStage();
  return useAsksForJob(stage === "sent" ? "new" : stage) ? "Send us the job post" : "Start a project";
}

// `start` is the surface the page opens on, so the header has the right colours before the scripts load.
export function Nav({ start = "" }: { start?: "" | "over-night" | "over-day" }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // The menu link under the pointer (or holding focus): its phase is the one the big moon shows.
  const [pointed, setPointed] = useState<number | null>(null);
  const menu = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  // The header leaves on the way down and comes back on the way up, but only for a real move: 12px down, 32px up. A finger
  // is never quite still on a touch screen, and answering every one-pixel step had the bar jumping in and out under the
  // reader's thumb. It also stays as it is while the page is zoomed (see lib/zoom.ts) and while the keyboard is in it.
  // One function for the life of the page: Lenis calls a new one straight away with the last scroll, which would undo
  // the header coming back for the keyboard.
  const turn = useRef(0); // how far the page has gone in the direction it's moving in
  const away = useRef(false);
  // A link to a section or to a filtered Library moves the page by itself as it opens. That's not the visitor on the way
  // down: until they've touched the page, the header stays, with our name in it.
  const touched = useRef(false);
  useEffect(() => {
    const first = new AbortController();
    const onInput = () => {
      touched.current = true;
      first.abort();
    };
    for (const input of ["wheel", "touchmove", "pointerdown", "keydown"]) window.addEventListener(input, onInput, { signal: first.signal, passive: true });
    return () => first.abort();
  }, []);
  const show = useCallback((visible: boolean, scroll: number) => {
    turn.current = scroll;
    away.current = !visible;
    setHidden(!visible);
  }, []);
  useLenis(
    useCallback(
      ({ scroll }: { scroll: number }) => {
        setScrolled(scroll > 24); // (the header gets a frosted background, so nothing shows through it)
        const moved = scroll - turn.current;
        const zoomed = document.documentElement.hasAttribute("data-zoomed");
        if (scroll <= 200) show(true, scroll);
        else if (!touched.current || zoomed || (away.current ? moved > 0 : moved < 0)) turn.current = scroll;
        else if (away.current && moved < -32) show(true, scroll);
        else if (!away.current && moved > 12 && !header.current?.querySelector(":focus-visible")) show(false, scroll);
      },
      [show],
    ),
  );
  // (here because every page has a header)
  const pathname = usePathname();
  const [page] = useState(pathname); // the one this header belongs to
  useLayoutEffect(() => backInPlace(page), [page]);
  const anchor = useAnchor();
  const openBrief = useStartProject({ replace: open });
  // On to somewhere else: the menu closes, and the page or the section it leads to takes the menu's place in the browser's
  // history (hence `replace` on its links), so Back doesn't stop at a menu nobody asked for.
  const leave = (hash = "") => {
    leaveOverlay(hash && onPage(hash) ? hash : "");
    setOpen(false);
  };
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (newTab(e)) return;
    leave(e.currentTarget.hash);
    anchor(e);
  };
  // The menu's main button and "Let's talk": close the menu, open the project brief and go to it.
  const startProject = (e: MouseEvent) => {
    if (newTab(e)) return;
    leave("#contact");
    openBrief(e);
  };
  // The section being read; on a page of its own, the section that page belongs to.
  const parent = pathname.startsWith("/work/") ? "work" : /^\/(library|picks)/.test(pathname) ? "library" : pathname.startsWith("/hire") ? "founders" : null;
  const active = useActiveSection(ids) ?? parent;
  const here = parent ? "true" : "location"; // for aria-current: a place on this page, or the part of the site it's in
  // Thin line under the header: how far down the page you are.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  useOverlay(menu, { open, name: "menu", onClose: () => setOpen(false), onReopen: () => setOpen(true), before: menuButton });
  // The page can't be seen behind it, so a screen reader doesn't come across it either. (Not with `inert`: for that the
  // browser works out the styles of the whole page again, and a tap waits for it. The keyboard stays in the menu as it is.)
  useEffect(() => {
    if (!open) return;
    const page = document.querySelectorAll("main, footer");
    page.forEach((el) => el.setAttribute("aria-hidden", "true"));
    return () => page.forEach((el) => el.removeAttribute("aria-hidden"));
  }, [open]);
  // How much of the menu's moon is lit: the link being pointed at, else the section being read, else the first.
  const phase = ((pointed ?? Math.max(ids.indexOf(active ?? ""), 0)) + 1) / links.length;

  // In light mode the header floats over both light sections and the dark "night" ones (hero, contact,
  // footer): it takes on the night colours while it's over one, so it always stays readable.
  const at = useOver(() => 40);
  // Until the first check has run it takes the page's own word for it (in light mode the name was dark on dark until
  // the page's scripts had loaded).
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setChecked(true));
    return () => cancelAnimationFrame(id);
  }, []);
  // (the menu is night in both themes, and so is the header above it, until its lower edge has passed on the way out)
  const [covered, setCovered] = useState(false);
  const surface = open || covered ? "over-night" : checked ? at : start;
  // The whole bar takes them on in one frame, and so do its two pills when they trade looks (loader.css): easing there, the
  // words had the colour of what's behind them for a moment.
  useLayoutEffect(() => {
    const el = header.current;
    if (!el) return;
    el.dataset.turning = "";
    const id = requestAnimationFrame(() => requestAnimationFrame(() => delete el.dataset.turning));
    return () => cancelAnimationFrame(id);
  }, [surface, open]);

  // The phone's status bar and browser chrome take their colour from <meta name="theme-color">. The site's own
  // light/dark switch and its dark sections don't follow the device setting, so match the colour to whatever is
  // actually at the top of the screen.
  const theme = useTheme();
  useEffect(() => {
    if (!theme) return;
    const dark = surface ? surface === "over-night" : theme === "dark";
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#050506" : "#f6f2ef"));
  }, [theme, surface]);

  // Other sticky bars (the Library filters) sit just below the header while it's showing and slide up when
  // it hides, so the two never overlap: they read --header-h and data-header on <html> (see globals.css).
  // (a layout effect, so that they set off in the same frame)
  const shown = !hidden || open;
  useLayoutEffect(() => {
    document.documentElement.dataset.header = shown ? "shown" : "hidden";
  }, [shown]);
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <header
        ref={header}
        // Keyboard users tabbing into the header bring it back even while scrolled down.
        onFocusCapture={() => show(true, window.scrollY)}
        className={`nav-bar fixed inset-x-0 top-0 z-[80] border-b px-5 py-4 text-paper transition-[translate] duration-400 ease-[var(--ease-out)] sm:px-10 ${
          hidden && !open ? "-translate-y-full" : ""
        } ${surface} ${scrolled && !open ? "border-line bg-ink/85 backdrop-blur-lg pointer-coarse:bg-ink pointer-coarse:backdrop-blur-none" : "border-transparent"}`}
      >
        <Link href="/" aria-label={`${site.name} home`} className="group flex items-center gap-3 pointer-coarse:min-h-11 pointer-coarse:min-w-11" replace={open} onClick={go}>
          {/* (.nav-mark: where the intro's mark lands, see Loader.tsx) */}
          <span className="nav-mark">
            <Mark width={36} height={38} priority className="h-9 w-auto" />
          </span>
          <span className="hidden items-baseline gap-1.5 font-display text-[1.375rem] font-semibold leading-none tracking-[-0.045em] sm:flex">
            leiluna <span className="serif text-[1.05em] tracking-[-0.01em] text-paper/75 transition-colors duration-300 group-hover:text-accent">studio</span>
          </span>
        </Link>

        {/* Desktop: the sections are one click away without opening the menu. The bar is an orbit: a small pink moon
            rides its lower edge to the section you're reading, and a faint pill follows the pointer. */}
        <nav
          aria-label="Sections"
          onMouseLeave={() => setHovered(null)}
          className="nav-sections h-12 items-center rounded-full border border-paper/15 bg-ink/85 px-1.5"
        >
          {links.map((l) => {
            const current = active === l.id;
            return (
              <Link
                key={l.href}
                href={l.href}
                replace={open}
                onClick={go}
                onMouseEnter={() => setHovered(l.id)}
                aria-current={current ? here : undefined}
                className={`relative flex h-9 items-center rounded-full px-4.5 pointer-coarse:h-11 text-[0.9375rem] press duration-300 ${current ? "text-paper" : "text-paper/70 hover:text-paper"}`}
              >
                {hovered === l.id && (
                  <motion.span
                    layoutId="nav-hover"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-paper/10"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                {/* (named after the page, or it would come flying from the header of the page before) */}
                {current && <motion.span layoutId={`nav-moon ${pathname}`} aria-hidden className="nav-moon" transition={{ type: "spring", stiffness: 260, damping: 28 }} />}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="nav-buttons flex items-center gap-2 sm:gap-2.5">
          {/* whether the site moves and how it looks, in one capsule (on small screens the first is in the menu) */}
          <div className="nav-tools flex rounded-full bg-ink/85 ring-1 ring-inset ring-paper/15 forced-colors:border">
            <MotionToggle className={`${tool} max-lg:hidden`} />
            <ThemeToggle className={tool} />
          </div>
          <Magnetic className="hidden sm:block">
            <Link
              href="/#contact"
              onClick={(e) => {
                track("Start project", { from: "header" });
                startProject(e);
              }}
              className={`flex ${pill} px-5 ${quiet} ${open ? "" : brightOnWide}`}
            >
              Let’s talk
            </Link>
          </Magnetic>
          <Magnetic>
            <button
              ref={menuButton}
              type="button"
              onClick={() => {
                setPointed(null);
                setOpen((o) => !o);
              }}
              aria-expanded={open}
              aria-controls="menu"
              className={`group flex ${pill} gap-3 pl-5 pr-4.5 ${bright} ${open ? "" : quietOnWide}`}
            >
              {/* both words share one cell, so the button keeps its width when the menu opens */}
              <span className="grid">
                <span className={`col-start-1 row-start-1 ${open ? "invisible" : ""}`}>Menu</span>
                <span className={`col-start-1 row-start-1 ${open ? "" : "invisible"}`}>Close</span>
              </span>
              <span aria-hidden className="relative block h-3 w-4.5">
                <span className={`${line} ${open ? "rotate-45" : "-translate-y-[3.5px] group-hover:-translate-y-[2px]"}`} />
                <span className={`${line} ${open ? "-rotate-45" : "translate-y-[3.5px] group-hover:translate-y-[2px]"}`} />
              </span>
            </button>
          </Magnetic>
        </div>
        {!open && <motion.span aria-hidden className="scroll-progress" style={{ scaleX: progress }} />}
      </header>

      <AnimatePresence onExitComplete={() => setCovered(false)}>
        {open && (
          // Always night, in both themes. Slides in as one viewport-sized layer (transform only), so phones and
          // tablets animate it on the GPU instead of repainting the whole screen every frame, which broke up into
          // blocks on Android.
          <motion.nav
            ref={menu}
            id="menu"
            aria-label="Main"
            data-lenis-prevent // (the page behind is held still, but a tall menu on a short screen still scrolls)
            className="over-night menu fixed inset-0 z-[70] bg-ink text-paper will-change-transform"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            onUpdate={({ y }) => setCovered(parseFloat(`${y}`) > -94)}
            // Opens on the iOS drawer curve; closes faster than it opens, once the links have dropped away.
            exit={{ y: "-100%", transition: { duration: 0.35, ease: [0.77, 0, 0.175, 1], delay: 0.08 } }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* The moon, beside the names on wide screens. The dark disc moves off it as you go down the
                list, so each name has its phase: a thin crescent at Work, full at Contact. At rest it shows the
                section you're in. */}
            <div aria-hidden className="menu-sky">
              <Moon phase="full" sizes="32rem" className="menu-moon" />
              <span className="menu-shadow" style={{ transform: `translateX(${-104 * phase}%)`, borderColor: `rgb(246 242 239 / ${0.2 * (1 - phase)})` }} />
            </div>

            <ul className="menu-list" onMouseLeave={() => setPointed(null)}>
              {links.map((l, i) => (
                <li key={l.href}>
                  <motion.div
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "105%", transition: { duration: 0.2, ease: [0.77, 0, 0.175, 1], delay: i * 0.02 } }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.05 }}
                  >
                    <Link
                      href={l.href}
                      replace
                      aria-current={active === l.id ? here : undefined}
                      onMouseEnter={() => setPointed(i)}
                      onFocus={() => setPointed(i)}
                      onBlur={() => setPointed(null)}
                      onClick={go}
                      className="menu-link"
                    >
                      <span className="menu-name">{l.label}</span>
                      <span className="menu-about">{l.about}</span>
                      <MoonPhase lit={(i + 1) / links.length} className="menu-phase" />
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>

            <motion.div
              className="menu-foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.4 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <button
                type="button"
                onClick={(e) => {
                  track("Start project", { from: "menu" });
                  startProject(e);
                }}
                className="group inline-flex min-h-14 items-center justify-between gap-6 rounded-full bg-brand py-2 pl-7 pr-2.5 text-base font-medium text-on-brand press duration-300 hover:bg-paper hover:text-ink forced-colors:border"
              >
                <StartWords />
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <ArrowRight aria-hidden className="size-4 -rotate-45 transition-transform duration-300 ease-[var(--ease-out)] group-hover:rotate-0" />
                </span>
              </button>
              <div className="menu-contact">
                <a
                  href={`mailto:${site.email}`}
                  onClick={() => track("Email clicked", { from: "menu" })}
                  className="text-paper underline decoration-paper/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  {site.email}
                </a>
                <CallLink from="menu">Book a free 30-min call</CallLink>
                {profileLinks.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="hover:text-paper">
                    {s.label}
                  </a>
                ))}
              </div>
              {/* (a click on either link closes the menu on the way) */}
              <div
                className="menu-people"
                onClickCapture={(e) => {
                  const link = (e.target as HTMLElement).closest("a");
                  if (link && !newTab(e)) leave(link.hash);
                }}
              >
                <FoundersLine />
                <div className="menu-open">
                  {site.available && (
                    <p className="text-paper/70">
                      <span className="pulse rounded-full bg-brand" />
                      Open for projects and roles
                    </p>
                  )}
                  <Link
                    href="/hire"
                    replace
                    onClick={(e) => {
                      track("Hiring", { from: "menu" });
                      anchor(e);
                    }}
                    className={textLink}
                  >
                    Hiring? Meet Mj and Sven
                  </Link>
                </div>
                {/* (from 1024px it's in the header, which stays in view above the menu) */}
                <MotionToggle words className="flex items-center gap-2 text-[0.9375rem] text-paper/70 transition-colors hover:text-paper pointer-coarse:min-h-11 lg:hidden" />
              </div>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
