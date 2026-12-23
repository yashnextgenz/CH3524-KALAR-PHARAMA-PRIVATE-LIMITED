"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/data/company";
import { KalarLogo } from "@/components/ui/KalarLogo";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // All main pages open with dark atmospheric photography headers
  const isDarkHeader =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/our-business" ||
    pathname === "/products" ||
    pathname === "/distribution" ||
    pathname === "/contact" ||
    pathname === "/privacy-policy" ||
    pathname === "/terms";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const useLightText = isDarkHeader && !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-[#E7E6E0] bg-[#F5F3ED]/95 py-4 backdrop-blur-sm"
            : isDarkHeader
            ? "border-b border-white/10 bg-transparent py-6"
            : "border-b border-[#E7E6E0] bg-[#F5F3ED]/95 py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 lg:px-12">
          <Link
            href="/"
            aria-label="KALAR PHARMA PRIVATE LIMITED Home"
            className="relative z-10 shrink-0"
          >
            <KalarLogo variant={useLightText ? "light" : "dark"} />
          </Link>

          {/* Desktop Refined Menu */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive = pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`editorial-link text-xs font-medium tracking-[0.14em] uppercase transition-colors duration-300 ${
                    useLightText
                      ? isActive
                        ? "text-[#F5F3ED]"
                        : "text-[#F5F3ED]/75 hover:text-[#F5F3ED]"
                      : isActive
                      ? "text-[#181A1C]"
                      : "text-[#181A1C]/60 hover:text-[#181A1C]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={`inline-flex h-9 w-9 items-center justify-center md:hidden ${
              useLightText ? "text-[#F5F3ED]" : "text-[#181A1C]"
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Minimalist Fullscreen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#F5F3ED] px-6 pt-28 pb-12 text-[#181A1C] md:hidden"
          >
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col divide-y divide-[#E7E6E0] border-y border-[#E7E6E0]"
            >
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="py-5 font-editorial text-3xl text-[#181A1C]"
              >
                Home
              </Link>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-5 font-editorial text-3xl text-[#181A1C]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="space-y-4 border-t border-[#E7E6E0] pt-6">
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:+917904664645"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-[#181A1C] px-4 text-xs font-semibold tracking-[0.16em] text-[#181A1C] uppercase"
                >
                  Call Us
                </a>
                <a
                  href="https://wa.me/917904664645"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center bg-[#192B45] px-4 text-xs font-semibold tracking-[0.16em] text-[#F5F3ED] uppercase"
                >
                  WhatsApp
                </a>
              </div>
              <div className="space-y-1 text-xs text-[#181A1C]/60">
                <p className="font-medium tracking-wider uppercase text-[#181A1C]">
                  KALAR PHARMA PRIVATE LIMITED
                </p>
                <p>Salem, Tamil Nadu – 636007</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
