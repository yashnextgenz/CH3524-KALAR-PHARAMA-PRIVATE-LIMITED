"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createTimeline, onScroll, stagger } from "animejs";
import {
  BRAND_PORTFOLIO,
  BUSINESS_SEGMENTS,
  CORE_VALUES,
  THERAPEUTIC_CATEGORIES,
} from "@/data/company";
import { TN_NODES } from "@/components/home/TamilNaduMap";
import { Lines, Photo } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

/*
 * The company in figures, the ideas behind its segments, and where to read on.
 * Every figure is counted from the site's own data, so it can never disagree
 * with the page it links to. Add others only when the client has supplied them.
 */

const FIGURES = [
  { count: BRAND_PORTFOLIO.length, label: "Brands", note: "One portfolio, one shared commitment", href: "/products" },
  { count: THERAPEUTIC_CATEGORIES.length, label: "Therapeutic segments", note: "From anti-infectives to formulations", href: "/therapeutics" },
  { count: BUSINESS_SEGMENTS.length, label: "Business capabilities", note: "From marketing to wholesale supply", href: "/our-business" },
  { count: TN_NODES.length, label: "Distribution locations", note: "Across Tamil Nadu, led from Salem", href: "/distribution" },
  { count: CORE_VALUES.length, label: "Values", note: "Behind every decision we make", href: "#values" },
];

export function Glance() {
  const ref = useRef<HTMLUListElement>(null);
  useMotion(ref, ({ root, $ }) => {
    const tl = createTimeline({
      autoplay: onScroll({ target: root, enter: "84% start", sync: "play none" }),
    });
    tl.add($("[data-rule]"), { scaleX: { from: 0, to: 1 }, duration: 1100, delay: stagger(90), ease: "inOut(3)" }, 0);
    tl.add($("[data-figure]"), { y: { from: "112%", to: "0%" }, duration: 1050, delay: stagger(90), ease: "out(4)" }, 250);
    tl.init();
  });
  return (
    <section className="wrap above pt-24 lg:pt-[20vh]">
      <Lines className="t-display text-midnight" lines={["Kalar at a glance."]} />
      <ul ref={ref} className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:mt-16 lg:grid-cols-5 lg:gap-x-8">
        {FIGURES.map(({ count, label, note, href }) => (
          <li key={label}>
            <Link href={href} className="group block h-full">
              <span data-rule className="block h-px origin-left bg-cobalt" aria-hidden="true" />
              <span className="line-mask mt-5">
                <span data-figure className="t-serif block text-[clamp(4.5rem,20vw,6rem)] leading-none text-midnight transition-colors duration-300 group-hover:text-cobalt lg:text-[min(8.5vw,9.5rem)]">
                  {count}
                </span>
              </span>
              <span className="mt-5 block text-lg leading-snug text-midnight">
                {label}{" "}
                <ArrowRight className="ml-1 inline-block h-4 w-4 text-cobalt transition-transform duration-500 ease-(--ease) group-hover:translate-x-1.5" aria-hidden="true" />
              </span>
              <span className="mt-1.5 block max-w-[15rem] text-ink/75">{note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** General, textbook answers. None of them describes a Kalar product. */
const QUESTIONS = [
  {
    segment: 0,
    question: "Why is there no single medicine for infection?",
    answer: "Bacteria, viruses, fungi and parasites are built differently, so each group needs its own kinds of medicine.",
    image: "/images/cap-formulations.jpg",
    alt: "Pipette filling a rack of laboratory sample tubes",
  },
  {
    segment: 1,
    question: "How does blood know when to clot?",
    answer: "An injury sets off a chain of steps that ends in a seal. Anticoagulants act on parts of that chain.",
    image: THERAPEUTIC_CATEGORIES[1].image,
    alt: "",
  },
  {
    segment: 2,
    question: "What does plasma carry?",
    answer: "It is the liquid part of blood. It moves blood cells around the body, along with proteins for clotting and defence.",
    image: THERAPEUTIC_CATEGORIES[2].image,
    alt: "",
    // Cropped to leave out another company's badge.
    crop: "origin-bottom scale-125",
  },
  {
    segment: 3,
    question: "What turns an ingredient into a medicine?",
    answer: "Formulation: combining it with other ingredients that give it a form, protect it and help the body take it in.",
    image: THERAPEUTIC_CATEGORIES[3].image,
    alt: "",
  },
];

/** Four short reads, one behind each segment, stepped so they do not form a wall. */
export function Questions() {
  return (
    <section className="wrap above pt-24 pb-24 lg:pt-[20vh] lg:pb-[16vh]">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-0">
        <Lines
          className="t-display text-midnight lg:col-span-7"
          lines={[
            "The science behind",
            <span key="b" className="t-serif italic">
              what we supply.
            </span>,
          ]}
        />
        <p className="t-body max-w-[26rem] text-ink/80 lg:col-span-4 lg:col-start-9">
          One question for each of our therapeutic segments. General information
          only, not medical advice.
        </p>
      </div>
      <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-x-8">
        {QUESTIONS.map(({ segment, question, answer, image, alt, crop = "" }, i) => {
          const { id, title } = THERAPEUTIC_CATEGORIES[segment];
          return (
            <li key={id} className={i % 2 ? "lg:pt-24" : ""}>
              <Link href={`/therapeutics#${id}`} className="group block">
                <Photo className="aspect-[4/5] max-sm:aspect-[5/4]">
                  <Image src={image} alt={alt} fill sizes="(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 22vw" className={`object-cover ${crop}`} />
                </Photo>
                <span className="mt-5 block text-cobalt">{title}</span>
                <h3 className="t-serif mt-2 text-[1.75rem] leading-[1.12] text-midnight transition-colors duration-300 group-hover:text-cobalt">
                  {question}
                </h3>
                <p className="mt-3 leading-relaxed text-ink/80">{answer}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const ONWARD = [
  { title: "Our brands", note: "The five names in our portfolio", href: "/products" },
  { title: "Distribution network", note: "How supply moves across Tamil Nadu", href: "/distribution" },
  { title: "Talk to us", note: "For hospitals, pharmacies and stockists", href: "/contact" },
];

export function Onward() {
  return (
    <section className="bg-mist">
      <nav aria-label="Read on" className="wrap above pb-24 lg:pb-32">
        <Lines className="t-title text-midnight lg:text-[3.5rem]" lines={["You may also want to see."]} />
        <ul className="mt-8 lg:mt-12">
          {ONWARD.map(({ title, note, href }) => (
            <li key={href} className="border-t border-midnight/20 last:border-b">
              <Link href={href} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-6 lg:grid-cols-12 lg:gap-0 lg:py-8">
                <span className="t-title t-serif text-midnight transition-[color,translate] duration-500 ease-(--ease) group-hover:translate-x-3 group-hover:text-cobalt lg:col-span-6 lg:col-start-1">
                  {title}
                </span>
                <span className="t-body row-start-2 text-ink/80 lg:col-span-5 lg:col-start-7 lg:row-start-1">{note}</span>
                <ArrowRight className="h-7 w-7 stroke-1 text-midnight lg:col-start-12 lg:row-start-1 lg:justify-self-end" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
