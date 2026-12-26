"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { animate, createTimeline, stagger, utils } from "animejs";
import { COMPANY, NAV_LINKS } from "@/data/company";
import { KalarLogo } from "@/components/ui/KalarLogo";
import { prefersStill } from "@/lib/motion";

const HEADER_LINE = 40;

/** Pages that open on dark ground, so the header is right from the first paint. */
const DARK_OPENINGS = ["/", "/our-business", "/therapeutics", "/distribution"];

interface Stretch {
  from: number;
  to: number;
  nav: string | null;
}

/**
 * Where stretches of the page begin and end. Measured once per layout, so while
 * scrolling the header only compares numbers. Dark ones switch halfway through
 * their passages.
 */
function measure(selector: string): Stretch[] {
  return [...document.querySelectorAll<HTMLElement>(selector)].flatMap((el) => {
    const { top, bottom, height } = el.getBoundingClientRect();
    // Pages already visited stay mounted, but hidden.
    if (!height) return [];
    const half = (kind: string) =>
      (el.querySelector<HTMLElement>(`[data-passage="${kind}"]`)?.offsetHeight ?? 0) / 2;
    return {
      from: top + window.scrollY + half("dusk"),
      to: bottom + window.scrollY - half("dawn"),
      nav: el.dataset.nav ?? null,
    };
  });
}

const within = (stretches: Stretch[], y: number) =>
  stretches.find(({ from, to }) => from <= y && to > y);

export function Navbar() {
  const pathname = usePathname();
  const [night, setNight] = useState(DARK_OPENINGS.includes(pathname));
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  // Remembering where the menu was opened closes it on any navigation.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let dark: Stretch[] | null = null;
    let sections: Stretch[] = [];
    const read = () => {
      frame = 0;
      if (!dark) {
        dark = measure("[data-night]");
        sections = pathname === "/" ? measure("main [data-nav]") : [];
      }
      const at = window.scrollY;
      setNight(Boolean(within(dark, at + HEADER_LINE)));
      setScrolled(at > 40);
      if (pathname === "/") setSection(within(sections, at + window.innerHeight / 2)?.nav ?? null);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    const relayout = () => {
      dark = null;
      queue();
    };
    queue();
    const layout = new ResizeObserver(relayout);
    layout.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", relayout);
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", relayout);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenedOn(null);
        toggle?.focus();
      }
      // Keep Tab inside the open menu and its toggle.
      if (e.key !== "Tab" || !toggle) return;
      const items = [toggle, ...(menuRef.current?.querySelectorAll<HTMLElement>("a") ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The menu is a sheet that comes down with its links following it.
  const wasOpen = useRef(false);
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || open === wasOpen.current) return;
    wasOpen.current = open;
    const shut = "inset(0% 0% 100% 0%)";
    const wide = "inset(0% 0% 0% 0%)";
    if (prefersStill()) {
      utils.set(menu, { clipPath: open ? wide : shut, visibility: open ? "visible" : "hidden" });
      return;
    }
    utils.set(menu, { visibility: "visible" });
    if (!open) {
      const closing = animate(menu, {
        clipPath: shut,
        duration: 480,
        ease: "inOut(3)",
        onComplete: () => utils.set(menu, { visibility: "hidden" }),
      });
      return () => {
        closing.pause();
      };
    }
    const opening = createTimeline({ id: "Menu opens" });
    opening.add(menu, { id: "Sheet comes down", clipPath: wide, duration: 650, ease: "inOut(4)" }, 0);
    opening.add(menu.querySelectorAll("[data-menu-item]"), {
      id: "Links follow",
      y: { from: 34, to: 0 },
      opacity: { from: 0, to: 1 },
      duration: 700,
      delay: stagger(45),
      ease: "out(4)",
    }, 220);
    opening.init();
    return () => {
      opening.pause();
    };
  }, [open]);

  // One marker travels between the links instead of appearing under each.
  const navRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const current = NAV_LINKS.find((l) => pathname.startsWith(l.href) || (pathname === "/" && section === l.href))?.href;
  useEffect(() => {
    const marker = markerRef.current;
    const nav = navRef.current;
    if (!marker || !nav) return;
    const place = (moving: boolean) => {
      const link = nav.querySelector<HTMLElement>(`[data-link="${current}"]`);
      const shown = Number(marker.style.opacity || 0) > 0.05;
      const to: Record<string, number> = link ? { x: link.offsetLeft, scaleX: link.offsetWidth / 100, opacity: 1 } : { opacity: 0 };
      if (!moving || prefersStill()) utils.set(marker, to);
      else {
        if (link && !shown) utils.set(marker, { x: link.offsetLeft, scaleX: 0.0001 });
        animate(marker, { ...to, duration: 520, ease: "inOut(3)" });
      }
    };
    place(true);
    const settle = () => place(false);
    window.addEventListener("resize", settle);
    return () => window.removeEventListener("resize", settle);
  }, [current]);

  const light = night || open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          light ? "on-dark text-ivory" : "text-ink"
        }`}
      >
        {/* A plain bar once the page moves: words pass under it, never fade */}
        <div
          aria-hidden="true"
          className={`header-bar pointer-events-none absolute inset-0 md:backdrop-blur-lg transition-[opacity,background-color] duration-500 ${
            light ? "bg-night/95 md:bg-night/80" : "bg-ivory/95 md:bg-ivory/80"
          } ${scrolled && !open ? "opacity-100" : "opacity-0"}`}
        />
        <div className="wrap relative flex h-20 items-center justify-between">
          <Link href="/" aria-label={`${COMPANY.name}, home`} className="shrink-0 py-2">
            <KalarLogo variant={light ? "light" : "dark"} />
          </Link>

          <nav ref={navRef} aria-label="Primary" className="relative hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((link) => {
              const isPage = pathname.startsWith(link.href);
              const isActive = isPage || (pathname === "/" && section === link.href);
              return (
                <Link
                  key={link.href}
                  data-link={link.href}
                  href={link.href}
                  aria-current={isPage ? "page" : undefined}
                  className={`relative inline-flex min-h-11 items-center transition-opacity duration-300 ${
                    isActive ? "" : "opacity-80 hover:opacity-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <span ref={markerRef} aria-hidden="true" className="absolute bottom-1.5 left-0 h-0.5 w-[100px] origin-left bg-current opacity-0" />
          </nav>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpenedOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="-mr-3 inline-flex h-11 items-center px-3 font-medium lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        inert={!open}
        style={{ clipPath: "inset(0% 0% 100% 0%)", visibility: "hidden" }}
            className="ground-night on-dark fixed inset-0 z-[45] flex flex-col justify-between gap-8 overflow-y-auto overscroll-contain px-(--gutter) pt-28 pb-8 text-ivory lg:hidden"
          >
            <nav aria-label="Menu" className="flex flex-col">
              {[{ label: "Home", href: "/" }, ...NAV_LINKS].map((link) => (
                <Link
                  key={link.href}
                  data-menu-item
                  href={link.href}
                  onClick={() => setOpenedOn(null)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className="t-serif py-1.5 text-[2.5rem] leading-[1.1] aria-[current=page]:text-sky"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div>
              <div className="grid grid-cols-2 gap-3">
                <a href={COMPANY.contact.phoneHref} className="btn btn-ivory">
                  Call us
                </a>
                <a
                  href={COMPANY.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  WhatsApp
                </a>
              </div>
              <p className="mt-6 text-ivory/75">Salem, Tamil Nadu – 636007</p>
            </div>
      </div>
    </>
  );
}
