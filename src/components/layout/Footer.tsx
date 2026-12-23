import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { COMPANY, NAV_LINKS } from "@/data/company";

export function Footer() {
  return (
    <footer className="relative z-20 border-t border-[#E7E6E0] bg-[#181A1C] text-[#F5F3ED]">
      <div className="mx-auto max-w-[1400px] px-6 py-10 md:pt-20 md:pb-12 lg:px-12">
        {/* Mobile Compact Footer */}
        <div className="space-y-6 md:hidden">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F5F3ED]">
              {COMPANY.name}
            </p>
            <a
              href={COMPANY.contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block text-xs leading-relaxed text-[#F5F3ED]/65"
            >
              {COMPANY.contact.address}
            </a>
          </div>

          {/* 1-Tap Mobile Contact Actions */}
          <div className="flex flex-wrap gap-2.5">
            <a
              href={COMPANY.contact.phoneHref}
              className="inline-flex min-h-[38px] items-center border border-white/20 px-3.5 text-[11px] font-medium tracking-[0.14em] text-[#F5F3ED] uppercase"
            >
              Call
            </a>
            <a
              href={COMPANY.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center bg-[#192B45] px-3.5 text-[11px] font-medium tracking-[0.14em] text-[#F5F3ED] uppercase"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:${COMPANY.contact.email}`}
              className="inline-flex min-h-[38px] items-center border border-white/20 px-3.5 text-[11px] font-medium tracking-[0.14em] text-[#F5F3ED] uppercase"
            >
              Email
            </a>
          </div>

          {/* Compact Horizontal Directory */}
          <nav
            aria-label="Mobile Footer Navigation"
            className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-[#F5F3ED]/75"
          >
            <Link href="/" className="hover:text-[#F5F3ED]">
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#F5F3ED]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Desktop Editorial Footer */}
        <div className="hidden grid-cols-1 gap-12 md:grid md:grid-cols-12">
          {/* Left Brand Identity */}
          <div className="md:col-span-5 space-y-6">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#F5F3ED]">
              {COMPANY.name}
            </p>
            <p className="max-w-md font-editorial text-2xl leading-snug text-[#F5F3ED]/85">
              {COMPANY.description}
            </p>
          </div>

          {/* Middle Navigation */}
          <div className="md:col-span-3 space-y-4">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#A4B2A0] uppercase">
              Directory
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/"
                  className="editorial-link text-[#F5F3ED]/75 transition-colors hover:text-[#F5F3ED]"
                >
                  Home
                </Link>
              </li>
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="editorial-link text-[#F5F3ED]/75 transition-colors hover:text-[#F5F3ED]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Corporate Office & Direct Contact */}
          <div className="md:col-span-4 space-y-4 text-sm text-[#F5F3ED]/75">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#A4B2A0] uppercase">
              Corporate Office
            </p>
            <p className="leading-relaxed">
              <a
                href={COMPANY.contact.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F5F3ED]"
              >
                {COMPANY.contact.address}
              </a>
            </p>

            <div className="space-y-2 pt-2">
              <p>
                <span className="text-[#F5F3ED]/45">Email: </span>
                <a
                  href={`mailto:${COMPANY.contact.email}`}
                  className="editorial-link text-[#F5F3ED]"
                >
                  {COMPANY.contact.email}
                </a>
              </p>
              <p>
                <span className="text-[#F5F3ED]/45">Phone: </span>
                <a
                  href={COMPANY.contact.phoneHref}
                  className="editorial-link text-[#F5F3ED]"
                >
                  {COMPANY.contact.phone}
                </a>
              </p>
              <p>
                <span className="text-[#F5F3ED]/45">Landline: </span>
                <a
                  href={COMPANY.contact.landlineHref}
                  className="editorial-link text-[#F5F3ED]"
                >
                  {COMPANY.contact.landline}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={COMPANY.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#A4B2A0] uppercase hover:text-[#F5F3ED]"
                >
                  <span>WhatsApp: {COMPANY.contact.phone}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#F5F3ED]/45 sm:flex-row sm:items-center md:mt-20 md:pt-8">
          <p>© 2026 {COMPANY.name}. All rights reserved.</p>
          <div className="flex items-center gap-6 md:gap-8">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#F5F3ED]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-[#F5F3ED]"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
