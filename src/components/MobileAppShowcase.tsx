"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarCheck,
  Zap,
  QrCode,
  Wallet,
  Star,
  Smartphone,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { FadeReveal } from "./Reveal";

export function MobileAppShowcase({
  alphaOpen = 11,
  betaOpen = 16,
}: {
  alphaOpen?: number;
  betaOpen?: number;
}) {
  const [screen, setScreen] = useState<"book" | "pass" | "angles">("book");
  const [selectedPitch, setSelectedPitch] = useState<"5v5" | "7v7">("5v5");

  return (
    <section className="relative mx-auto max-w-7xl overflow-hidden px-4 py-20 sm:px-6">
      {/* Subtle background grid & glow matching reference */}
      <div className="pitch-grid-bg pointer-events-none absolute inset-0 rounded-3xl opacity-40" />
      <div className="pointer-events-none absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />

      <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <FadeReveal className="lg:col-span-6">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            <span className="h-[2px] w-7 bg-lime-400" />
            MOBILE APP &amp; PWA
          </div>

          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your Game,{" "}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-lime-400 bg-clip-text text-transparent">
              Your App.
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            The official <strong className="text-white">TurfX Arena</strong> experience for
            Zindabazar, Sylhet — reserve Field 1 (5v5) or Field 2 (7v7), pay via
            bKash/Nagad/Card, and walk in with your QR Gate Pass.
          </p>

          {/* 2x2 Feature Grid */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              {
                icon: CalendarCheck,
                title: "Instant Booking",
                desc: "Lock 5v5 or 7v7 indoor slots in under 30 seconds.",
              },
              {
                icon: Zap,
                title: "Real-Time Slots",
                desc: "Live open hours across Arena Alpha & Arena Beta.",
              },
              {
                icon: QrCode,
                title: "QR Gate Pass",
                desc: "Digital entry ticket & squad split-bill in one tap.",
              },
              {
                icon: Wallet,
                title: "bKash, Nagad & Card",
                desc: "Pay 30% advance or full online with instant TrxID.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-400/25 bg-lime-400/10 text-lime-300">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-white">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Rating Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
            <div className="flex items-center gap-0.5 text-lime-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-lime-400" />
              ))}
            </div>
            <span className="font-semibold text-zinc-200">4.9 Rating</span>
            <span>•</span>
            <span>Zindabazar, Sylhet</span>
            <span>•</span>
            <span>FIFA-Grade Indoor</span>
          </div>

          {/* Store Badges */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/book"
              className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-lime-400 to-emerald-400 px-5 py-3 text-black shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              <Smartphone className="h-5 w-5" />
              <div className="text-left leading-tight">
                <div className="text-[9px] font-bold uppercase tracking-wider opacity-80">
                  Web App &amp; Android
                </div>
                <div className="font-display text-sm font-black">Launch TurfX App</div>
              </div>
            </Link>

            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3 text-zinc-300">
              <div className="text-left leading-tight">
                <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                  Coming Soon
                </div>
                <div className="font-display text-sm font-bold text-zinc-200">
                  iOS App Store
                </div>
              </div>
            </div>
          </div>

          {/* Scan QR Card */}
          <div className="glass-card mt-5 inline-flex items-center gap-4 rounded-2xl p-3.5">
            <div className="rounded-xl bg-white p-1.5">
              <QRCodeSVG value="https://turfx-sylhet.app/book" size={56} />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white">
                Scan to Book on Phone
              </div>
              <div className="text-xs text-zinc-400">
                Instant access to TurfX Arena Sylhet
              </div>
              <Link
                href="/book"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-lime-400 hover:underline"
              >
                Open Live Slots <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </FadeReveal>

        {/* RIGHT COLUMN — DUAL IPHONE MOCKUPS */}
        <FadeReveal delay={0.15} className="relative flex flex-col items-center lg:col-span-6">
          <div className="relative flex w-full max-w-[440px] items-center justify-center py-4">
            {/* Back Tilted Phone */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-0 top-10 hidden w-[235px] rotate-[7deg] rounded-[36px] border border-white/15 bg-[#0a130e] p-2.5 opacity-80 shadow-2xl sm:block"
            >
              <div className="overflow-hidden rounded-[28px] bg-[#0e1a13] p-4 text-white">
                <div className="flex items-center justify-between text-[10px] text-zinc-400">
                  <span className="font-mono">TURFX PASS</span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                    CONFIRMED
                  </span>
                </div>
                <div className="mt-4 flex justify-center rounded-2xl bg-white p-3">
                  <QRCodeSVG value="TURFX:TX-5011" size={110} />
                </div>
                <div className="mt-3 text-center font-mono text-xs font-bold text-lime-400">
                  TX-5011 • FIELD 1 (5v5)
                </div>
                <div className="mt-1 text-center text-[10px] text-zinc-400">
                  Zindabazar, Sylhet • 6:00 PM
                </div>
              </div>
            </motion.div>

            {/* Front Primary iPhone */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-[290px] rounded-[42px] border-[3px] border-zinc-700/80 bg-[#080e0b] p-2.5 shadow-[0_30px_80px_rgba(16,185,129,0.22)] sm:w-[305px]"
            >
              {/* Dynamic Island */}
              <div className="mx-auto mb-2 h-5 w-24 rounded-full bg-black" />

              <div className="overflow-hidden rounded-[30px] bg-[#0d1712] text-white">
                {/* App Top Bar */}
                <div className="flex items-center justify-between bg-[#08120d] px-4 py-3">
                  <div>
                    <div className="font-display text-xs font-black text-white">
                      TurfX <span className="text-emerald-400">Sylhet</span>
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-zinc-400">
                      <MapPin className="h-2.5 w-2.5 text-emerald-400" />
                      Zindabazar
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" />
                    Live
                  </span>
                </div>

                {/* Interactive Screen Content */}
                <div className="p-3.5">
                  {screen === "book" && (
                    <div className="space-y-3">
                      <div className="relative h-28 overflow-hidden rounded-2xl">
                        <Image
                          src={
                            selectedPitch === "5v5"
                              ? "/images/field-1-5v5.jpg"
                              : "/images/field-2-7v7.jpg"
                          }
                          alt="TurfX Mobile Pitch"
                          fill
                          className="object-cover"
                          sizes="300px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                          <div>
                            <div className="text-[10px] font-bold text-lime-400">
                              {selectedPitch === "5v5" ? "FIELD 1 • 5v5" : "FIELD 2 • 7v7"}
                            </div>
                            <div className="font-display text-sm font-black text-white">
                              {selectedPitch === "5v5" ? "Arena Alpha" : "Arena Beta"}
                            </div>
                          </div>
                          <div className="font-mono text-xs font-bold text-emerald-300">
                            {selectedPitch === "5v5" ? "৳2,200+" : "৳3,200+"}
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Step 1 • Choose Pitch
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedPitch("5v5")}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            selectedPitch === "5v5"
                              ? "border-lime-400 bg-lime-400/15"
                              : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          <div className="text-[11px] font-bold text-white">Arena Alpha</div>
                          <div className="font-mono text-[10px] text-lime-300">
                            5v5 • ৳2,200
                          </div>
                          <div className="mt-1 text-[9px] text-emerald-400">
                            {alphaOpen} open today
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPitch("7v7")}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            selectedPitch === "7v7"
                              ? "border-lime-400 bg-lime-400/15"
                              : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          <div className="text-[11px] font-bold text-white">Arena Beta</div>
                          <div className="font-mono text-[10px] text-lime-300">
                            7v7 • ৳3,200
                          </div>
                          <div className="mt-1 text-[9px] text-emerald-400">
                            {betaOpen} open today
                          </div>
                        </button>
                      </div>

                      <Link
                        href={`/book?field=${selectedPitch}`}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-2.5 text-xs font-extrabold text-black"
                      >
                        Select Time Slot <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}

                  {screen === "pass" && (
                    <div className="space-y-3 py-2 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Digital QR Entry Pass
                      </div>
                      <div className="mx-auto inline-block rounded-2xl bg-white p-3">
                        <QRCodeSVG value="TURFX:TX-7031" size={120} />
                      </div>
                      <div className="font-mono text-sm font-black text-lime-400">
                        #TX-7031
                      </div>
                      <div className="text-[11px] text-zinc-300">
                        Arena Beta (7v7) • 7:00 PM – 8:00 PM
                      </div>
                      <div className="rounded-xl bg-emerald-500/15 py-2 text-[10px] font-semibold text-emerald-300">
                        bKash Paid • Scan at Zindabazar Gate
                      </div>
                    </div>
                  )}

                  {screen === "angles" && (
                    <div className="space-y-2.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Multi-Angle Pitch Views
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { img: "/images/field-1-5v5.jpg", lbl: "F1 Corner" },
                          { img: "/images/field-2-7v7.jpg", lbl: "F2 Broadcast" },
                          { img: "/images/angle-goalpost.jpg", lbl: "Goalpost" },
                          { img: "/images/angle-lounge.jpg", lbl: "VIP Lounge" },
                        ].map((a) => (
                          <div
                            key={a.lbl}
                            className="relative aspect-[16/11] overflow-hidden rounded-xl"
                          >
                            <Image
                              src={a.img}
                              alt={a.lbl}
                              fill
                              className="object-cover"
                              sizes="140px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                            <span className="absolute bottom-1.5 left-2 text-[9px] font-bold text-white">
                              {a.lbl}
                            </span>
                          </div>
                        ))}
                      </div>
                      <Link
                        href="/fields"
                        className="block rounded-xl bg-white/10 py-2 text-center text-[11px] font-bold text-white"
                      >
                        Open Interactive Radar →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Screen Switcher Dots */}
          <div className="mt-4 flex items-center gap-2">
            {(
              [
                { id: "book", label: "Book" },
                { id: "pass", label: "QR Pass" },
                { id: "angles", label: "Angles" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  screen === item.id
                    ? "bg-lime-400 text-black"
                    : "bg-white/10 text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </FadeReveal>
      </div>
    </section>
  );
}
