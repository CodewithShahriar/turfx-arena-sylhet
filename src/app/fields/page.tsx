"use client";

import Image from "next/image";
import Link from "next/link";
import { FadeReveal, TiltCard } from "@/components/Reveal";
import { MultiAngleExplorer } from "@/components/MultiAngleExplorer";
import { ARENA_ANGLES } from "@/lib/constants";
import { CheckCircle2, Ruler, Layers, Sun, Users, ArrowRight } from "lucide-react";

const PITCHES = [
  {
    badge: "FIELD 1 • 5v5 INDOOR CAGE",
    name: "Arena Alpha",
    image: "/images/field-1-5v5.jpg",
    dimensions: "100ft × 65ft",
    turf: "FIFA Quality Pro 50mm Diamond Monofilament",
    players: "10–12 Players (5v5 / 6v6)",
    lighting: "24x Anti-Glare 400W LED Floodlights",
    base: "৳2,200 / hr",
    peak: "৳3,000 / hr",
    highlights: [
      "High-rebound perimeter netting for non-stop play",
      "Shock-absorbing rubber infill for joint safety",
      "Direct access to hydration zone & locker rooms",
    ],
    bookHref: "/book?field=5v5",
  },
  {
    badge: "FIELD 2 • 7v7 CHAMPIONSHIP",
    name: "Arena Beta",
    image: "/images/field-2-7v7.jpg",
    dimensions: "145ft × 85ft",
    turf: "FIFA Quality Pro 55mm + 15mm Shock-Pad",
    players: "14–16 Players (7v7 / 8v8)",
    lighting: "36x Broadcast-Grade 500W LED Floodlights",
    base: "৳3,200 / hr",
    peak: "৳4,500 / hr",
    highlights: [
      "Glass-walled VIP team dugouts & tactical benches",
      "4K GoPro highlight camera mount ready",
      "Tournament-grade goalposts & penalty box markings",
    ],
    bookHref: "/book?field=7v7",
  },
];

export default function FieldsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
            Dual-Pitch Indoor Complex
          </span>
          <h1 className="font-display mt-4 text-4xl font-black text-white sm:text-5xl">
            Two Distinct Pitches.{" "}
            <span className="text-emerald-400">Five Camera Perspectives.</span>
          </h1>
          <p className="mt-4 text-base text-zinc-400">
            Whether your squad wants fast-paced 5v5 cage football or full-width 7v7 tactical
            matches, both arenas operate on independent schedules so you can book either pitch
            separately.
          </p>
        </div>
      </FadeReveal>

      {/* Pitch Comparison Cards */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {PITCHES.map((pitch, i) => (
          <FadeReveal key={pitch.name} delay={i * 0.1}>
            <TiltCard className="glass-card flex h-full flex-col justify-between rounded-3xl p-4 sm:p-6">
              <div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                  <Image
                    src={pitch.image}
                    alt={pitch.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black">
                    {pitch.badge}
                  </span>
                  <h2 className="font-display absolute bottom-4 left-4 text-3xl font-black text-white">
                    {pitch.name}
                  </h2>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Ruler className="h-3.5 w-3.5 text-emerald-400" /> Dimensions
                    </div>
                    <div className="mt-1 font-semibold text-white">{pitch.dimensions}</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Users className="h-3.5 w-3.5 text-emerald-400" /> Capacity
                    </div>
                    <div className="mt-1 font-semibold text-white">{pitch.players}</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Layers className="h-3.5 w-3.5 text-emerald-400" /> Turf Spec
                    </div>
                    <div className="mt-1 font-semibold text-white">{pitch.turf}</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Sun className="h-3.5 w-3.5 text-emerald-400" /> Lighting
                    </div>
                    <div className="mt-1 font-semibold text-white">{pitch.lighting}</div>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {pitch.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-sm text-zinc-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs text-zinc-400">
                    Standard: <span className="font-mono text-white">{pitch.base}</span>
                  </div>
                  <div className="text-xs text-zinc-400">
                    Prime Night: <span className="font-mono text-lime-400">{pitch.peak}</span>
                  </div>
                </div>
                <Link
                  href={pitch.bookHref}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-5 py-3 text-xs font-extrabold text-black transition hover:brightness-110"
                >
                  Book {pitch.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </TiltCard>
          </FadeReveal>
        ))}
      </div>

      {/* Interactive 5-Angle Explorer */}
      <div className="mt-20">
        <FadeReveal>
          <h2 className="font-display mb-6 text-3xl font-black text-white">
            Interactive Multi-Angle Pitch Explorer
          </h2>
        </FadeReveal>
        <MultiAngleExplorer />
      </div>

      {/* All Angle Cards */}
      <div className="mt-16">
        <FadeReveal>
          <h3 className="font-display mb-6 text-2xl font-bold text-white">
            Complete Camera Gallery
          </h3>
        </FadeReveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ARENA_ANGLES.map((angle, idx) => (
            <FadeReveal key={angle.id} delay={idx * 0.05}>
              <div className="glass-card group overflow-hidden rounded-2xl p-2.5">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                  <Image
                    src={angle.image}
                    alt={angle.label}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-3">
                  <div className="font-mono text-[11px] font-semibold text-emerald-400">
                    {angle.camera}
                  </div>
                  <div className="font-display mt-1 text-lg font-bold text-white">
                    {angle.label}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{angle.description}</p>
                </div>
              </div>
            </FadeReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
