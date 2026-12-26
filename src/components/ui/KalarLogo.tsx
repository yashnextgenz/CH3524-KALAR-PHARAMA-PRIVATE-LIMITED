import React from "react";
import Image from "next/image";
import emblem from "../../../public/images/kalar-logo-emblem.png";

interface KalarLogoProps {
  /** "light" sits on dark grounds, "dark" on light ones. */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Header lockup: the company emblem, with the name set beside it because the
 * lettering inside the emblem is too small to read at header size.
 */
export function KalarLogo({ variant = "dark", className = "" }: KalarLogoProps) {
  const color = variant === "light" ? "text-[#F5F3ED]" : "text-[#181A1C]";

  return (
    <div
      className={`inline-flex items-center gap-3 select-none transition-colors duration-300 ${color} ${className}`}
    >
      <Image src={emblem} alt="" loading="eager" sizes="40px" className="h-16 w-auto shrink-0" />
      <div className="flex flex-col leading-none">
        <span className="text-xs font-semibold tracking-[0.18em] uppercase sm:tracking-[0.26em]">
          KALAR PHARMA
        </span>
        <span className="mt-1 text-[9px] font-medium tracking-[0.24em] uppercase opacity-75 sm:tracking-[0.34em]">
          PRIVATE LIMITED
        </span>
      </div>
    </div>
  );
}
