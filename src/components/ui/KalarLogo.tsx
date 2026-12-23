import React from "react";

interface KalarLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Ultra-minimal Swiss editorial monogram & medical cross for KALAR PHARMA PRIVATE LIMITED.
 */
export function KalarLogo({ variant = "dark", className = "" }: KalarLogoProps) {
  const isLight = variant === "light";
  const primary = isLight ? "#F5F3ED" : "#181A1C";
  const accent = isLight ? "#A4B2A0" : "#3158A5";

  const dividerClass = isLight ? "bg-white/20" : "bg-[#181A1C]/15";
  const titleColorClass = isLight ? "text-[#F5F3ED]" : "text-[#181A1C]";
  const subtitleColorClass = isLight ? "text-[#F5F3ED]/50" : "text-[#181A1C]/45";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none sm:gap-3.5 ${className}`}>
      {/* Ultra-Minimal Swiss "K" Monogram + Precision Medical Cross */}
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Vertical Monogram Stem */}
        <line
          x1="4.5"
          y1="3.5"
          x2="4.5"
          y2="22.5"
          stroke={primary}
          strokeWidth="1.5"
          strokeLinecap="square"
        />

        {/* Upper & Lower Architectural "K" Arms */}
        <path
          d="M17.5 3.5L9.5 13L17.5 22.5"
          stroke={primary}
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* Precision Swiss Medical Cross */}
        <path
          d="M21.5 9.5V16.5M18 13H25"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>

      {/* Subtle Architectural Hairline Divider */}
      <span
        className={`h-5 w-px transition-colors duration-300 ${dividerClass}`}
        aria-hidden="true"
      />

      {/* Editorial Luxury Wordmark */}
      <div className="flex flex-col leading-none">
        <span
          className={`font-primary text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors duration-300 sm:text-[12px] sm:tracking-[0.26em] ${titleColorClass}`}
        >
          KALAR PHARMA
        </span>
        <span
          className={`mt-1 text-[7.5px] font-medium tracking-[0.24em] uppercase transition-colors duration-300 sm:text-[8px] sm:tracking-[0.34em] ${subtitleColorClass}`}
        >
          PRIVATE LIMITED
        </span>
      </div>
    </div>
  );
}
