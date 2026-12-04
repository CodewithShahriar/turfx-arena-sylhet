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
  Smartphone,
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
  return (
    <section className="relative mx-auto max-w-7xl overflow-hidden px-4 py-20 sm:px-6">
      {/* Subtle background grid & glow */}
      <div className="pitch-grid-bg pointer-events-none absolute inset-0 rounded-3xl opacity-40" />
      <div className="pointer-events-none absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />

      <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
        {/* LEFT COLUMN — Cleanly Aligned Info & Store Preview */}
        <FadeReveal className="lg:col-span-6">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-lime-400">
            <span className="h-[2px] w-7 bg-lime-400" />
            MOBILE APP • COMING SOON
          </div>

          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your Game,{" "}
            <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-lime-400 bg-clip-text text-transparent">
              Your App.
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            The official <strong className="text-white">TurfX Arena</strong> mobile app for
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
            <span className="font-semibold text-zinc-200">4.9 Preview</span>
            <span>•</span>
            <span>Zindabazar, Sylhet</span>
            <span>•</span>
            <span>iOS &amp; Android</span>
          </div>

          {/* Balanced Store Badges + QR Preview Card */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-3 rounded-2xl border border-lime-400/30 bg-gradient-to-r from-lime-400/15 to-emerald-400/10 px-4 py-3 text-white">
                <Smartphone className="h-5 w-5 shrink-0 text-lime-400" />
                <div className="leading-tight">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-lime-300">
                    Coming Soon
                  </div>
                  <div className="font-display text-sm font-black">Google Play</div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-zinc-300">
                <Smartphone className="h-5 w-5 shrink-0 text-zinc-400" />
                <div className="leading-tight">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                    Coming Soon
                  </div>
                  <div className="font-display text-sm font-bold text-zinc-200">
                    App Store
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card flex items-center gap-3.5 rounded-2xl p-3.5">
              <div className="shrink-0 rounded-xl bg-white p-1.5">
                <QRCodeSVG value="https://turfx-sylhet.app" size={64} />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-white">
                  App Preview QR
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                  Mobile app launching soon for Sylhet players.
                </p>
              </div>
            </div>
          </div>
        </FadeReveal>

        {/* RIGHT COLUMN — STATIC DUAL IPHONE APP PREVIEW */}
        <FadeReveal delay={0.15} className="relative flex flex-col items-center lg:col-span-6">
          <div className="relative flex w-full max-w-[440px] items-center justify-center py-4">
            {/* Back Tilted Phone (QR Pass Preview) */}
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

            {/* Front Primary iPhone (Static App Design Preview) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none relative z-10 w-[290px] select-none rounded-[42px] border-[3px] border-zinc-700/80 bg-[#080e0b] p-2.5 shadow-[0_30px_80px_rgba(16,185,129,0.22)] sm:w-[305px]"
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
                    <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                    Preview
                  </span>
                </div>

                {/* App Screen Body */}
                <div className="space-y-3 p-3.5">
                  <div className="relative h-28 overflow-hidden rounded-2xl">
                    <Image
                      src="/images/field-1-5v5.jpg"
                      alt="TurfX Mobile Pitch"
                      fill
                      className="object-cover"
                      sizes="300px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                      <div>
                        <div className="text-[10px] font-bold text-lime-400">
                          FIELD 1 • 5v5
                        </div>
                        <div className="font-display text-sm font-black text-white">
                          Arena Alpha
                        </div>
                      </div>
                      <div className="font-mono text-xs font-bold text-emerald-300">
                        ৳2,200+
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Step 1 • Choose Pitch
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-lime-400 bg-lime-400/15 p-2.5 text-left">
                      <div className="text-[11px] font-bold text-white">Arena Alpha</div>
                      <div className="font-mono text-[10px] text-lime-300">
                        5v5 • ৳2,200
                      </div>
                      <div className="mt-1 text-[9px] text-emerald-400">
                        {alphaOpen} open today
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-left">
                      <div className="text-[11px] font-bold text-white">Arena Beta</div>
                      <div className="font-mono text-[10px] text-lime-300">
                        7v7 • ৳3,200
                      </div>
                      <div className="mt-1 text-[9px] text-emerald-400">
                        {betaOpen} open today
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-2.5 text-center text-xs font-extrabold text-black">
                    Select Time Slot →
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </FadeReveal>
      </div>
    </section>
  );
}
