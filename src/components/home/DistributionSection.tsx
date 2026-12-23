"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/TextReveal";
import { INDIA_STATE_PATHS, INDIA_VIEWBOX } from "@/data/indiaMapPaths";

const TN_NODES = [
  {
    id: "salem",
    label: "Salem",
    role: "Corporate Office & Coordination Hub",
    cx: 147,
    cy: 413,
  },
  {
    id: "chennai",
    label: "Chennai",
    role: "Metropolitan Distribution Node",
    cx: 175,
    cy: 396,
  },
  {
    id: "coimbatore",
    label: "Coimbatore",
    role: "Western Regional Node",
    cx: 132,
    cy: 422,
  },
  {
    id: "trichy",
    label: "Tiruchirappalli",
    role: "Central Regional Node",
    cx: 155,
    cy: 426,
  },
  {
    id: "madurai",
    label: "Madurai",
    role: "Southern Regional Node",
    cx: 146,
    cy: 444,
  },
];

export function DistributionSection() {
  const [selectedNode, setSelectedNode] = useState(TN_NODES[0]);

  return (
    <section className="border-t border-[#E7E6E0] bg-[#F5F3ED] py-16 text-[#181A1C] sm:py-24 lg:py-36">
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Content */}
          <div className="min-w-0 lg:col-span-6 space-y-8">
            <Reveal>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
                05 — Distribution Network
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h2 className="font-primary text-3xl leading-[1.06] font-light tracking-[-0.025em] sm:text-5xl lg:text-6xl">
                From regional reach to{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  wider possibilities.
                </span>
              </h2>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="max-w-lg text-base leading-relaxed text-[#181A1C]/75">
                Our initial operating market is Tamil Nadu, India — connecting
                corporate hospitals, clinics, chain pharmacies, and stockists
                through disciplined direct stockist, CFA fulfilment, and
                regional wholesale channels.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="grid grid-cols-1 gap-8 border-t border-[#E7E6E0] pt-8 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.18em] text-[#3158A5] uppercase">
                    Initial Focus
                  </p>
                  <p className="mt-2 font-editorial text-2xl text-[#181A1C]">
                    Tamil Nadu, India
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#181A1C]/65">
                    Regional distribution anchored from Salem across key
                    clinical and pharmacy corridors.
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/50 uppercase">
                    Future Ambition
                  </p>
                  <p className="mt-2 font-editorial text-2xl text-[#181A1C]">
                    Pan-India &amp; Derma
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#181A1C]/65">
                    Long-term strategic direction to expand into dermatology
                    and broader national distribution.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <Link
                href="/distribution"
                className="editorial-link text-xs font-semibold tracking-[0.18em] text-[#192B45] uppercase"
              >
                <span>Distribution Strategy</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          {/* Right Official Political Map of India (All 28 States & 8 UTs) */}
          <div className="min-w-0 lg:col-span-6">
            <Reveal delay={0.12}>
              <div className="border border-[#E7E6E0] bg-[#FFFFFF] p-6 sm:p-10">
                <div className="mb-4 flex items-baseline justify-between border-b border-[#E7E6E0] pb-4">
                  <span className="text-[11px] font-medium tracking-[0.18em] text-[#181A1C]/55 uppercase">
                    Geographic Footprint
                  </span>
                  <span className="font-editorial text-lg italic text-[#192B45]">
                    {selectedNode.label}
                  </span>
                </div>

                <div className="flex items-center justify-center py-2">
                  <svg
                    viewBox={INDIA_VIEWBOX}
                    className="h-[300px] w-full max-w-[330px] sm:h-[380px] sm:max-w-[360px]"
                    fill="none"
                    role="img"
                    aria-label="Official map of India showing all states and union territories with Tamil Nadu highlighted"
                  >
                    {/* All States & Union Territories */}
                    {INDIA_STATE_PATHS.map((region) => {
                      const isTN = region.id === "Tamil Nadu";
                      return (
                        <path
                          key={region.id}
                          d={region.d}
                          fill={isTN ? "#192B45" : "#F5F3ED"}
                          stroke={isTN ? "#FFFFFF" : "#181A1C"}
                          strokeOpacity={isTN ? 0.9 : 0.2}
                          strokeWidth={isTN ? 0.8 : 0.45}
                        />
                      );
                    })}

                    {/* Future Pan-India Strategic Ambition Arcs */}
                    <motion.path
                      d="M147 413 Q 115 280 140 155"
                      stroke="#3158A5"
                      strokeOpacity="0.4"
                      strokeWidth="0.9"
                      strokeDasharray="3 4"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2 }}
                    />
                    <motion.path
                      d="M147 413 Q 210 315 280 230"
                      stroke="#A4B2A0"
                      strokeOpacity="0.65"
                      strokeWidth="0.9"
                      strokeDasharray="3 4"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, delay: 0.15 }}
                    />

                    {/* Internal Tamil Nadu Network Lines from Salem */}
                    {TN_NODES.slice(1).map((node) => (
                      <motion.line
                        key={node.id}
                        x1={147}
                        y1={413}
                        x2={node.cx}
                        y2={node.cy}
                        stroke="#F5F3ED"
                        strokeOpacity="0.75"
                        strokeWidth="0.9"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.25 }}
                      />
                    ))}

                    {/* Interactive Tamil Nadu Nodes */}
                    {TN_NODES.map((node) => {
                      const isActive = selectedNode.id === node.id;
                      return (
                        <g
                          key={node.id}
                          onClick={() => setSelectedNode(node)}
                          onMouseEnter={() => setSelectedNode(node)}
                          className="cursor-pointer"
                        >
                          {isActive && (
                            <circle
                              cx={node.cx}
                              cy={node.cy}
                              r="6.5"
                              stroke="#F5F3ED"
                              strokeOpacity="0.85"
                              strokeWidth="0.9"
                            />
                          )}
                          <circle
                            cx={node.cx}
                            cy={node.cy}
                            r={node.id === "salem" ? "3.2" : "2.4"}
                            fill="#F5F3ED"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="mt-4 flex flex-col gap-1 border-t border-[#E7E6E0] pt-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-medium text-[#181A1C]">
                    {selectedNode.label}
                  </span>
                  <span className="text-[#181A1C]/60">{selectedNode.role}</span>
                </div>

                {/* Touch-friendly Node Selector for Mobile & Tablet */}
                <div className="mt-4 flex flex-wrap gap-2 lg:hidden">
                  {TN_NODES.map((node) => {
                    const isActive = selectedNode.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNode(node)}
                        className={`min-h-[38px] border px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase transition-colors ${
                          isActive
                            ? "border-[#192B45] bg-[#192B45] text-[#F5F3ED]"
                            : "border-[#E7E6E0] bg-[#F5F3ED] text-[#181A1C]"
                        }`}
                      >
                        {node.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
