"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { smoothScrollTo } from "@/components/ui/SmoothScrollProvider";

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => smoothScrollTo(0)}
      aria-label="Back to top of page"
      inert={!visible}
      className={`fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#181A1C]/20 bg-[#F5F3ED] text-[#181A1C] shadow-[0_8px_24px_rgba(24,26,28,0.14)] transition-[opacity,translate,background-color,color,border-color] duration-300 hover:border-[#192B45] hover:bg-[#192B45] hover:text-[#F5F3ED] sm:right-8 sm:bottom-8 sm:h-12 sm:w-12 ${
        visible ? "" : "translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
