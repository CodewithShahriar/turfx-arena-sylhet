"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Camera, ArrowUpRight } from "lucide-react";
import { FIELD1_ANGLES, FIELD2_ANGLES } from "@/lib/constants";

export function MultiAngleExplorer() {
  const [selectedField, setSelectedField] = useState<"5v5" | "7v7">("5v5");
  const [activeIndex, setActiveIndex] = useState(0);

  const angles = selectedField === "5v5" ? FIELD1_ANGLES : FIELD2_ANGLES;
  const current = angles[activeIndex] || angles[0];

  function handleFieldSwitch(field: "5v5" | "7v7") {
    setSelectedField(field);
    setActiveIndex(0);
  }

  return (
    <div className="space-y-5">
      {/* Field 1 / Field 2 Camera Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleFieldSwitch("5v5")}
          className={`rounded-2xl border px-4 py-2.5 text-xs font-extrabold transition ${
            selectedField === "5v5"
              ? "border-emerald-400 bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
              : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-emerald-500/40 hover:text-white"
          }`}
        >
          FIELD 1 • Arena Alpha (5v5) — 4 Angles
        </button>
        <button
          type="button"
          onClick={() => handleFieldSwitch("7v7")}
          className={`rounded-2xl border px-4 py-2.5 text-xs font-extrabold transition ${
            selectedField === "7v7"
              ? "border-lime-400 bg-lime-400 text-black shadow-lg shadow-lime-400/20"
              : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-lime-400/40 hover:text-white"
          }`}
        >
          FIELD 2 • Arena Beta (7v7) — 4 Angles
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Cinematic Viewport */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-2 lg:col-span-8">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black sm:aspect-[16/10]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={current.image}
                  alt={current.label}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/40" />
              </motion.div>
            </AnimatePresence>

            {/* Top HUD */}
            <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2 sm:left-4 sm:right-4 sm:top-4">
              <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-black/75 px-2.5 py-1 backdrop-blur-md sm:gap-2 sm:px-3.5 sm:py-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                <span className="font-mono text-[10px] font-semibold tracking-wider text-emerald-300 sm:text-xs">
                  {current.camera}
                </span>
              </div>
              <span className="hidden rounded-full border border-white/15 bg-black/75 px-3 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md sm:inline-flex">
                {current.field}
              </span>
            </div>

            {/* Bottom Caption */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-col justify-between gap-2.5 sm:bottom-4 sm:left-4 sm:right-4 sm:flex-row sm:items-end sm:gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white sm:text-3xl">
                  {current.label}
                </h3>
                <p className="mt-0.5 line-clamp-2 max-w-xl text-xs text-zinc-300 sm:mt-1 sm:line-clamp-none sm:text-sm">
                  {current.description}
                </p>
              </div>
              <Link
                href={`/book?field=${selectedField}`}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-3.5 py-2 text-xs font-bold text-black shadow-lg transition hover:brightness-110 sm:px-4 sm:py-2.5"
              >
                Book Field {selectedField === "5v5" ? "1 (5v5)" : "2 (7v7)"}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive Tactical Radar + Angle Selector */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                <Camera className="h-3.5 w-3.5" />
                {selectedField === "5v5" ? "Field 1 Radar" : "Field 2 Radar"}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                {angles.length} Angles
              </span>
            </div>

            {/* Interactive SVG Pitch Map with Clickable Hotspots */}
            <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#07140d]">
              <svg
                viewBox="0 0 200 120"
                className="h-full w-full stroke-emerald-500/35"
                fill="none"
                strokeWidth="1.2"
              >
                <rect x="10" y="10" width="180" height="100" rx="4" />
                <line x1="100" y1="10" x2="100" y2="110" />
                <circle cx="100" cy="60" r="18" />
                <rect x="10" y="34" width="24" height="52" />
                <rect x="166" y="34" width="24" height="52" />
              </svg>

              {angles.map((angle, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={{ left: `${angle.hotspot.x}%`, top: `${angle.hotspot.y}%` }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                    title={angle.label}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 -m-2 animate-ping rounded-full bg-lime-400/50" />
                    )}
                    <span
                      className={`relative flex h-7 w-7 items-center justify-center rounded-full font-mono text-[10px] font-bold transition ${
                        isSelected
                          ? "scale-110 bg-lime-400 text-black shadow-lg shadow-lime-400/40"
                          : "border border-emerald-400/50 bg-black/80 text-emerald-300 hover:scale-110 hover:bg-emerald-500 hover:text-black"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Angle List Buttons */}
          <div className="mt-4 space-y-2">
            {angles.map((angle, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-white"
                      : "border border-transparent bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-lime-400" : "text-zinc-500"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-medium">{angle.label}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">{angle.field}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
