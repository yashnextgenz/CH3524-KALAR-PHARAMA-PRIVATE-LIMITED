"use client";

import React, { useRef, useState } from "react";
import { ContactForm } from "@/components/contact/ContactForm";
import { COMPANY } from "@/data/company";

/*
 * Contact is about the conversation. The only graphic is a line between two
 * points: it closes as the visitor completes the form.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;

const { contact } = COMPANY;
const CHANNELS = [
  { label: "Phone", value: contact.phone, href: contact.phoneHref },
  { label: "WhatsApp", value: contact.phone, href: contact.whatsappHref, external: true },
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Landline", value: contact.landline, href: contact.landlineHref },
  { label: "Corporate office", value: contact.address, href: contact.mapsHref, external: true },
];

export function ContactDesk() {
  const desk = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(0);

  // Read from the form itself, so the form needs to know nothing about the line.
  const read = () =>
    requestAnimationFrame(() => {
      const needed = [...(desk.current?.querySelectorAll<HTMLInputElement>("[required]") ?? [])];
      setDone(needed.length ? needed.filter((field) => field.validity.valid).length / needed.length : 1);
    });

  return (
    <div className="wrap above pt-32 pb-24 lg:grid lg:grid-cols-12 lg:pt-44 lg:pb-32">
      <div className="lg:col-span-5">
        <h1 className="t-display text-midnight lg:text-[min(4.2vw,5.5rem)]">
          <span className="line-mask">
            <span className="enter-line" style={css(0, 0)}>
              Better access starts with
            </span>
          </span>
          <span className="line-mask">
            <span className="enter-line t-serif italic" style={css(0, 1)}>
              better connections.
            </span>
          </span>
        </h1>
        <p className="enter-fade t-body mt-6 max-w-[28rem] text-ink/80" style={css(0, 0)}>
          Connect with KALAR PHARMA PRIVATE LIMITED to explore pharmaceutical
          marketing, distribution, and business collaboration opportunities.
        </p>
        <ul className="mt-10 max-w-[30rem] lg:mt-14">
          {CHANNELS.map(({ label, value, href, external }, i) => (
            <li key={label}>
              <a
                href={href}
                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                className="group relative block py-4 sm:flex sm:gap-6"
              >
                <span className="block w-36 shrink-0 text-ink/75">{label}</span>
                <span className="mt-0.5 block text-lg break-words text-midnight transition-colors duration-300 group-hover:text-cobalt sm:mt-0">
                  {value}
                </span>
                <span className="enter-rule absolute inset-x-0 bottom-0 h-px origin-left bg-midnight/20" style={css(0.5 + i * 0.1)} aria-hidden="true" />
                <span
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-cobalt transition-transform duration-500 ease-(--ease) group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div ref={desk} onInput={read} onClick={read} onSubmit={read} className="mt-20 lg:col-span-6 lg:col-start-7 lg:mt-3">
        <div className="enter-fade relative mb-12 h-4" style={css(0, 1)} aria-hidden="true">
          <span className="absolute inset-x-2 top-[7px] h-0.5 bg-midnight/15" />
          <span
            className="absolute inset-x-2 top-[7px] h-0.5 origin-left bg-cobalt transition-transform duration-700 ease-(--ease)"
            style={{ transform: `scaleX(${0.06 + done * 0.94})` }}
          />
          <span className="absolute top-0 left-0 h-4 w-4 rounded-full bg-cobalt" />
          <span
            className={`absolute top-0 right-0 h-4 w-4 rounded-full border-[3px] border-cobalt transition-colors delay-300 duration-500 ${
              done === 1 ? "bg-cobalt" : "bg-ivory"
            }`}
          />
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
