"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarCheck,
  Zap,
  QrCode,
  Wallet,
  Star,
  MapPin,
  ArrowLeft,
  Wifi,
  Battery,
  Signal,
  Play,
  Apple,
  Check,
  Clock,
} from "lucide-react";
import { FadeReveal } from "./Reveal";

export function MobileAppShowcase({
  alphaOpen = 11,
  betaOpen = 16,
}: {
  alphaOpen?: number;
  betaOpen?: number;
}) {
  return (
    <section className="relative mx-auto max-w-7xl overflow-hidden px-4 py-20 sm:px-6">
      {/* Subtle background grid & glow */}
      <div className="pitch-grid-bg pointer-events-none absolute inset-0 rounded-3xl opacity-40" />
      <div className="pointer-events-none absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />

      <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
        {/* LEFT COLUMN — Real Live App Presentation */}
        <FadeReveal className="lg:col-span-6">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            <span className="h-[2px] w-7 bg-lime-400" />
            MOBILE APP
          </div>

          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your Game,{" "}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-lime-400 bg-clip-text text-transparent">
              Your App.
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            The official <strong className="text-white">TurfX Arena</strong> app for
            Sylhet — book Field 1 (5v5) or Field 2 (7v7), manage reservations, and stay
            updated from your phone. Free on Google Play &amp; App Store.
          </p>

          {/* 2x2 Feature Grid */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              {
                icon: CalendarCheck,
                title: "Instant booking",
                desc: "Reserve 5v5 or 7v7 indoor slots in under a minute.",
              },
              {
                icon: Zap,
                title: "Real-time slots",
                desc: "See what's open right now across both pitches.",
              },
              {
                icon: QrCode,
                title: "QR gate pass",
                desc: "Instant digital ticket for fast Zindabazar check-in.",
              },
              {
                icon: Wallet,
                title: "Seamless checkout",
                desc: "Pay via bKash, Nagad, or Card right in one app.",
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
            <span className="font-semibold text-zinc-200">Everyone • Sports</span>
            <span>•</span>
            <span>TurfX Arena Sylhet</span>
          </div>

          {/* Real Store Badges + Scan to Install Card */}
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-lime-400 to-emerald-400 px-5 py-3 text-black shadow-lg shadow-emerald-500/20">
                <Play className="h-5 w-5 fill-black" />
                <div className="leading-tight">
                  <div className="text-[9px] font-bold uppercase tracking-wider opacity-80">
                    GET IT ON
                  </div>
                  <div className="font-display text-sm font-black">Google Play</div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3 text-white">
                <Apple className="h-5 w-5 fill-white" />
                <div className="leading-tight">
                  <div className="text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
                    Download on the
                  </div>
                  <div className="font-display text-sm font-bold">App Store</div>
                </div>
              </div>
            </div>

            <div className="glass-card inline-flex items-center gap-4 rounded-2xl p-3.5">
              <div className="shrink-0 rounded-xl bg-white p-1.5">
                <QRCodeSVG value="https://turfx-sylhet.app/download" size={56} />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-white">
                  Scan to install
                </div>
                <div className="text-xs text-zinc-400">
                  Opens TurfX Arena on Google Play &amp; App Store
                </div>
                <div className="mt-0.5 text-xs font-bold text-lime-400">
                  Open Store Link →
                </div>
              </div>
            </div>
          </div>
        </FadeReveal>

        {/* RIGHT COLUMN — AUTHENTIC MOBILE APP IPHONE MOCKUPS */}
        <FadeReveal delay={0.15} className="relative flex flex-col items-center lg:col-span-6">
          <div className="pointer-events-none relative flex w-full max-w-[460px] select-none items-center justify-center py-4">
            {/* Back Tilted iPhone (Time Slots Screen) */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-0 top-12 hidden w-[250px] rotate-[8deg] rounded-[38px] border-[3px] border-zinc-700/70 bg-[#0b130e] p-2 opacity-85 shadow-2xl sm:block"
            >
              <div className="overflow-hidden rounded-[30px] bg-[#f4f7f5] text-zinc-900">
                <div className="bg-[#0e2418] px-4 pb-3 pt-4 text-white">
                  <div className="flex items-center justify-between text-[9px] opacity-80">
                    <span>9:41</span>
                    <span>5G • 100%</span>
                  </div>
                  <div className="mt-2 font-display text-xs font-bold">
                    Select Time Slot
                  </div>
                </div>
                <div className="space-y-2 p-3">
                  <div className="rounded-xl bg-white p-2.5 shadow-sm">
                    <div className="text-[10px] font-bold text-emerald-700">
                      FIELD 2 • 7v7 PRO
                    </div>
                    <div className="font-mono text-xs font-black text-zinc-900">
                      7:00 PM – 8:00 PM
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-500 bg-emerald-50 p-2.5">
                    <div className="flex justify-between text-[10px] font-bold text-emerald-800">
                      <span>8:00 PM</span>
                      <span>৳4,500</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-[10px] text-zinc-500 shadow-sm">
                    9:00 PM • ৳4,500
                  </div>
                  <div className="mt-2 rounded-xl bg-emerald-600 py-2 text-center text-[10px] font-extrabold text-white">
                    Confirm with bKash
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Front Primary iPhone (Authentic Mobile Booking App UI) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-[295px] rounded-[44px] border-[4px] border-zinc-700/90 bg-[#090d0b] p-2 shadow-[0_32px_90px_rgba(16,185,129,0.24)] sm:w-[315px]"
            >
              <div className="overflow-hidden rounded-[34px] bg-[#f5f7f6] text-zinc-900">
                {/* Dark Green App Header + iOS Status Bar */}
                <div className="bg-[#0e2619] px-4 pb-3.5 pt-2.5 text-white">
                  {/* iOS Status Bar */}
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span>9:41</span>
                    <div className="h-4 w-20 rounded-full bg-black" />
                    <div className="flex items-center gap-1">
                      <Signal className="h-2.5 w-2.5" />
                      <Wifi className="h-2.5 w-2.5" />
                      <Battery className="h-3 w-3" />
                    </div>
                  </div>

                  {/* App Navigation Row */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold leading-none">Book a slot</div>
                        <div className="mt-0.5 text-[9px] text-emerald-200/80">
                          TurfX Arena • FIFA-grade
                        </div>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-lime-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                      Live
                    </span>
                  </div>

                  {/* Stepper Dots */}
                  <div className="mt-3 flex items-center justify-between px-1 text-[8px] font-semibold text-emerald-200/80">
                    <span className="flex items-center gap-1 text-white">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-black">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      Field
                    </span>
                    <span className="h-[1px] flex-1 bg-white/20 mx-1" />
                    <span className="flex items-center gap-1 text-white">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-lime-400 text-black font-bold">
                        2
                      </span>
                      Date
                    </span>
                    <span className="h-[1px] flex-1 bg-white/20 mx-1" />
                    <span className="flex items-center gap-1">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/15">
                        3
                      </span>
                      Slots
                    </span>
                    <span className="h-[1px] flex-1 bg-white/20 mx-1" />
                    <span className="flex items-center gap-1">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/15">
                        4
                      </span>
                      Pay
                    </span>
                  </div>
                </div>

                {/* App Content Sheet */}
                <div className="space-y-3 p-3">
                  {/* Venue Photo Banner Card */}
                  <div className="relative h-28 overflow-hidden rounded-2xl shadow-md">
                    <Image
                      src="/images/field-1-5v5.jpg"
                      alt="TurfX Arena Sylhet"
                      fill
                      className="object-cover"
                      sizes="300px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />
                    <div className="absolute left-2.5 right-2.5 top-2 flex items-center justify-between">
                      <span className="rounded bg-lime-400 px-1.5 py-0.5 text-[8px] font-black text-black">
                        FIFA-GRADE
                      </span>
                      <span className="rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold text-white">
                        ★ 4.9
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                      <div className="font-display text-sm font-black">
                        TurfX Sylhet
                      </div>
                      <div className="flex items-center gap-1 text-[9px] text-zinc-300">
                        <MapPin className="h-2.5 w-2.5 text-emerald-400" />
                        Zindabazar • 6 AM – 12 AM
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[9px]">
                        <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 font-semibold text-emerald-300">
                          ● 2 Pitches Live
                        </span>
                        <span className="font-mono font-bold text-lime-300">
                          From ৳2,200
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Facility Chips */}
                  <div className="flex gap-1.5 text-[9px] font-semibold text-zinc-700">
                    <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 shadow-xs">
                      Healthy Cafe
                    </span>
                    <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 shadow-xs">
                      Free Parking
                    </span>
                    <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 shadow-xs">
                      Lockers
                    </span>
                  </div>

                  {/* Step 1: Choose Field */}
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                      STEP 1 • Choose field
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-2.5">
                        <div className="text-[11px] font-extrabold text-zinc-900">
                          Arena Alpha
                        </div>
                        <div className="text-[9px] text-zinc-600">Football • 5v5</div>
                        <div className="mt-1 font-mono text-[10px] font-black text-zinc-900">
                          ৳2,200/slot
                        </div>
                        <div className="mt-1 text-[8px] font-bold text-emerald-700">
                          ● {alphaOpen} open today
                        </div>
                      </div>

                      <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                        <div className="text-[11px] font-extrabold text-zinc-900">
                          Arena Beta
                        </div>
                        <div className="text-[9px] text-zinc-600">Football • 7v7</div>
                        <div className="mt-1 font-mono text-[10px] font-black text-zinc-900">
                          ৳3,200/slot
                        </div>
                        <div className="mt-1 text-[8px] font-bold text-emerald-700">
                          ● {betaOpen} open today
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom App Action Bar */}
                  <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 shadow-sm">
                    <div className="flex items-center gap-1.5 text-[9px] text-zinc-500">
                      <Clock className="h-3 w-3 text-emerald-600" />
                      30-day calendar
                    </div>
                    <div className="rounded-xl bg-[#0e2619] px-3 py-1.5 text-[10px] font-bold text-white">
                      Select slots →
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Static App Screen Dots */}
          <div className="mt-3 flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-lime-400" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
          </div>
        </FadeReveal>
      </div>
    </section>
  );
}
