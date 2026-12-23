"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => smoothScrollTo(0)}
          aria-label="Back to top of page"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#181A1C]/20 bg-[#F5F3ED]/95 text-[#181A1C] shadow-[0_8px_24px_rgba(24,26,28,0.14)] backdrop-blur-sm transition-colors duration-200 hover:border-[#192B45] hover:bg-[#192B45] hover:text-[#F5F3ED] sm:right-8 sm:bottom-8 sm:h-12 sm:w-12"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
