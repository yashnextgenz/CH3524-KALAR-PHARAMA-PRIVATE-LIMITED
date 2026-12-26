"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { animate, onScroll, stagger } from "animejs";
import { CREDENTIALS, LEADERS, MILESTONES, REACH, SHOW_GAPS } from "@/data/companyProfile";
import { Lines, Photo } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

/*
 * Story, leadership and record. The words come from data/companyProfile.ts.
 * What is still missing there is shown as a gap, or left out altogether,
 * depending on SHOW_GAPS. Nothing here makes a claim of its own.
 */

/** A dashed outline is a gap everywhere in these sections; a solid line is a fact. */
function Gap({ children = "To be added" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-dashed border-midnight/45 px-3 py-0.5 font-sans text-sm leading-relaxed tracking-normal text-ink/75">
      {children}
    </span>
  );
}

function useRules(ref: React.RefObject<HTMLElement | null>) {
  useMotion(ref, ({ root, $ }) => {
    const rules = $("[data-rule]");
    if (!rules.length) return;
    animate(rules, {
      scaleX: { from: 0, to: 1 },
      duration: 1100,
      delay: stagger(110),
      ease: "inOut(3)",
      autoplay: onScroll({ target: root, enter: "82% start", sync: "play none" }),
    });
  });
}

export function Story() {
  const ref = useRef<HTMLOListElement>(null);
  useRules(ref);
  const steps = MILESTONES.filter(({ year, text }) => SHOW_GAPS || (year && text));
  if (!steps.length) return null;
  return (
    <section className="wrap above pt-24 lg:pt-[22vh]">
      <Lines className="t-display text-midnight" lines={["Our story."]} />
      <ol ref={ref} className="mt-12 lg:mt-16 lg:flex">
        {steps.map(({ year, title, text }) => (
          <li key={title} className="relative pb-10 pl-9 last:pb-0 lg:flex-1 lg:pt-10 lg:pr-8 lg:pb-0 lg:pl-0">
            <span className="absolute top-2 bottom-0 left-[7px] w-px bg-cobalt/50 lg:hidden" aria-hidden="true" />
            <span data-rule className="absolute top-[7px] right-0 left-0 hidden h-px origin-left bg-cobalt/50 lg:block" aria-hidden="true" />
            <span
              className={`absolute top-0 left-0 h-[15px] w-[15px] rounded-full border-2 border-cobalt ${year ? "bg-cobalt" : "bg-ivory"}`}
              aria-hidden="true"
            />
            <p className="t-serif text-5xl leading-none text-midnight lg:text-6xl">{year ?? <Gap>Year to be added</Gap>}</p>
            <h3 className="mt-4 text-xl leading-snug text-midnight">{title}</h3>
            <p className="t-body mt-2 max-w-[20rem] text-ink/80">{text ?? "A sentence or two will go here."}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Leadership() {
  const people = LEADERS.filter(({ name, role }) => SHOW_GAPS || (name && role));
  if (!people.length) return null;
  return (
    <section className="wrap above pt-24 lg:pt-[18vh]">
      <Lines
        className="t-display text-midnight"
        lines={[
          "The people",
          <span key="b" className="t-serif italic">
            behind Kalar.
          </span>,
        ]}
      />
      <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-x-8">
        {people.map(({ name, role, bio, photo }, i) => (
          <li key={name ?? i}>
            {photo ? (
              <Photo className="aspect-[4/5]">
                <Image src={photo} alt={name ? `Portrait of ${name}` : ""} fill sizes="(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 30vw" className="object-cover" />
              </Photo>
            ) : (
              SHOW_GAPS && (
                <div className="grid aspect-[4/5] place-items-center rounded-[20px] border border-dashed border-midnight/45">
                  <Gap>Photo to be added</Gap>
                </div>
              )
            )}
            <h3 className="t-title t-serif mt-5 text-midnight">{name ?? "Name"}</h3>
            <p className="mt-1 text-cobalt">{role ?? "Role"}</p>
            {(bio || SHOW_GAPS) && (
              <p className="t-body mt-3 max-w-[26rem] text-ink/80">
                {bio ?? "A line or two about this person will go here."}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Reach in figures beside the registrations that stand behind the company. */
export function Record() {
  const ref = useRef<HTMLDivElement>(null);
  useRules(ref);
  const known = ({ value }: { value: string | null }) => SHOW_GAPS || value;
  const reach = REACH.filter(known);
  const credentials = CREDENTIALS.filter(known);
  if (!reach.length && !credentials.length) return null;
  return (
    <section className="wrap above pb-24 lg:pb-[16vh]">
      <Lines className="t-display text-midnight" lines={["Our reach, on record."]} />
      <div ref={ref} className="mt-12 grid gap-16 lg:mt-16 lg:grid-cols-12 lg:gap-0">
        {reach.length > 0 && (
          <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-10 lg:col-span-6">
            {reach.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-3 text-lg leading-snug text-midnight">{label}</dt>
                <dd className="flex min-h-14 items-end lg:min-h-[4.5rem]">
                  {value ? (
                    <span className="t-serif text-6xl leading-none text-midnight lg:text-7xl">{value}</span>
                  ) : (
                    <Gap />
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {credentials.length > 0 && (
          <dl className="lg:col-span-5 lg:col-start-8">
            {credentials.map(({ label, value }) => (
              <div key={label} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5">
                <span data-rule className="absolute inset-x-0 top-0 h-px origin-left bg-midnight/25" aria-hidden="true" />
                <dt className="text-ink/80">{label}</dt>
                <dd className="text-lg break-words text-midnight">{value ?? <Gap />}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
