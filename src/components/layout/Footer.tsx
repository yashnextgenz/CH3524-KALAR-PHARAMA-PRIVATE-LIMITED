import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Ambient } from "@/components/ambient/Ambient";
import { COMPANY, NAV_LINKS } from "@/data/company";
import logo from "../../../public/images/kalar-logo-full.png";

const { contact } = COMPANY;
const quiet = "inline-flex min-h-8 items-center text-ivory/80 transition-colors hover:text-ivory";

export function Footer() {
  return (
    <footer data-night className="on-dark relative z-40 bg-night text-ivory">
      <Ambient scene="evening" top="soft" />
      <div className="wrap relative grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-0 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-5">
          <Image
            src={logo}
            alt={`${COMPANY.name}: Distributing the Colour of Life`}
            sizes="288px"
            className="mb-8 h-auto w-64 lg:w-72"
          />
          <p className="t-serif text-2xl leading-snug lg:max-w-[26rem] lg:text-3xl">
            {COMPANY.description}
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-7">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-1">
            {[{ label: "Home", href: "/" }, ...NAV_LINKS].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={quiet}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic lg:col-span-4 lg:col-start-9">
          <a
            href={contact.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="block leading-relaxed text-ivory/80 transition-colors hover:text-ivory"
          >
            {contact.address}
          </a>
          <ul className="mt-5 space-y-1">
            <li>
              <a href={`mailto:${contact.email}`} className={quiet}>
                {contact.email}
              </a>
            </li>
            <li>
              <a href={contact.phoneHref} className={quiet}>
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={contact.landlineHref} className={quiet}>
                {contact.landline} (landline)
              </a>
            </li>
            <li>
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={quiet}
              >
                Message us on WhatsApp
              </a>
            </li>
          </ul>
        </address>
      </div>

      <div className="wrap relative flex flex-col gap-3 pb-8 text-sm text-ivory/70 sm:flex-row sm:items-center sm:justify-between sm:pr-24">
        <p>© 2026 {COMPANY.name}. All rights reserved.</p>
        <div className="flex gap-7">
          <Link href="/privacy-policy" className={quiet}>
            Privacy policy
          </Link>
          <Link href="/terms" className={quiet}>
            Terms and conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
