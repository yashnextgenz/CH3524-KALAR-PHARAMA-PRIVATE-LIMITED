"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { createTimeline, animate, onScroll, splitText, stagger } from "animejs";
import { useMotion } from "@/lib/motion";

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);

  // The headline and the photograph start in CSS (globals.css), at first paint,
  // so the page can be read before any script has run. The timeline takes over
  // from there: copy, actions, then the cue to scroll.
  useMotion(ref, ({ $ }) => {
    // A running CSS animation would win over the timeline.
    $(".enter-late").forEach((el) => (el.style.animation = "none"));
    const [copy] = $("[data-hero-copy]");
    const { words } = splitText(copy, { words: true });
    const intro = createTimeline({ id: "Hero intro" });
    intro.set(copy, { id: "Copy ready", opacity: 1 }, 0);
    intro.add(words, {
      id: "Copy reads in",
      opacity: { from: 0, to: 1 },
      y: { from: "0.7em", to: "0em" },
      duration: 750,
      delay: stagger(22),
      ease: "out(3)",
    }, 450);
    intro.add($("[data-hero-action]"), {
      id: "Actions arrive",
      opacity: { from: 0, to: 1 },
      y: { from: 18, to: 0 },
      duration: 800,
      delay: stagger(90),
      ease: "out(4)",
    }, 950);
    intro.add($("[data-hero-cue]"), {
      id: "Cue to scroll",
      opacity: { from: 0, to: 1 },
      duration: 900,
      ease: "out(2)",
    }, 1400);
    intro.add($("[data-hero-thread]"), {
      id: "Thread draws",
      scaleY: { from: 0, to: 1 },
      duration: 1300,
      ease: "inOut(3)",
    }, 1400);
    intro.init();

    animate($("[data-hero-photo]"), {
      id: "Hero photo gives way",
      opacity: { from: 1, to: 0 },
      scale: { from: 1, to: 1.1 },
      ease: "linear",
      autoplay: onScroll({ target: $("[data-hero-first]")[0], enter: "start start", leave: "start end", sync: true }),
    });
  });

  return (
    <section ref={ref} data-dna-scene="hero" className="hero-track">
      {/* The molecule recedes behind the menu; this scrolls off with the page */}
      <div data-clear className="pointer-events-none absolute top-5 right-0 h-8 w-1/3 max-lg:w-24" aria-hidden="true" />
      {/* Second stage: the complete structure, once the copy has left */}
      <div
        data-dna-scene="establish"
        data-dna-window
        className="absolute inset-x-0 top-[100svh] bottom-0"
        aria-hidden="true"
      />
      <div className="absolute inset-0" aria-hidden="true">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div
            data-hero-photo
            className="photo !bg-transparent pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,#000_40%,transparent_96%)]"
          >
            <Image
              src="/images/hero-lab.jpg"
              alt=""
              fill
              preload
              sizes="100vw"
              className="enter-photo object-cover object-[70%_center] opacity-60"
            />
            {/* Shade only where the words are; leave the glassware visible */}
            <div className="absolute inset-0 z-[2] bg-[linear-gradient(90deg,rgba(11,23,48,0.82)_0%,rgba(11,23,48,0.5)_45%,rgba(11,23,48,0)_75%)]" />
          </div>
        </div>
      </div>

      {/* Shown only when WebGL is unavailable */}
      <div
        className="pointer-events-none absolute top-0 right-0 z-10 hidden h-svh w-full [mask-image:linear-gradient(180deg,rgb(0_0_0/0.1)_5%,#000_18%)] group-data-[dna-fallback]/dna:block lg:w-[52%]"
        aria-hidden="true"
      >
        <Image
          src="/images/dna-still.webp"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 52vw"
          className="object-cover"
        />
      </div>

      <div data-hero-first className="wrap above flex min-h-svh items-end pt-28 pb-10 lg:pb-14">
        <div data-clear className="w-fit">
          <h1 className="t-mega">
            <span className="line-mask">
              <span className="enter-line" style={delay(0)}>
                Better
              </span>
            </span>
            <span className="line-mask">
              <span className="enter-line" style={delay(1)}>
                healthcare.
              </span>
            </span>
            <span className="line-mask">
              <span className="enter-line t-serif italic" style={delay(2)}>
                Built on trust.
              </span>
            </span>
          </h1>

          <p data-hero-copy className="enter-late t-lead mt-8 max-w-[34rem] text-ivory/90 lg:mt-12">
            KALAR PHARMA connects quality-focused pharmaceutical solutions with
            the healthcare professionals and communities that depend on them.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link data-hero-action href="/products" className="btn btn-ivory enter-late">
              Explore brands
            </Link>
            <Link data-hero-action href="/contact" className="btn btn-outline enter-late">
              Contact us
            </Link>
          </div>
        </div>
        <div
          data-hero-cue
          className="enter-late absolute right-(--gutter) bottom-14 hidden items-end gap-4 text-ivory/80 lg:flex"
          aria-hidden="true"
        >
          <span className="pb-1">Scroll to look closer</span>
          <span className="block h-24 w-px bg-ivory/20">
            <span data-hero-thread className="block h-full w-full origin-top bg-ivory/80" />
          </span>
        </div>
      </div>
    </section>
  );
}
