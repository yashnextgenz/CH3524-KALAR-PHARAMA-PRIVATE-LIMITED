"use client";

import React from "react";
import { motion } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 20,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.75,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionEyebrow({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-3">
      <span
        className={`h-px w-6 ${
          light ? "bg-[#A4B2A0]" : "bg-[#192B45]"
        }`}
      />
      <span
        className={`text-[11px] font-medium tracking-[0.2em] uppercase ${
          light ? "text-[#F5F3ED]/75" : "text-[#181A1C]/65"
        }`}
      >
        {children}
      </span>
    </div>
  );
}
