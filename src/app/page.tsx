"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Zap,
  QrCode,
  CloudRainWind,
  Trophy,
  Shield,
  Lock,
  Shirt,
  Sun,
  Coffee,
  Car,
  DoorOpen,
} from "lucide-react";
import { FadeReveal, MagneticButton, TiltCard } from "@/components/Reveal";
import { MultiAngleExplorer } from "@/components/MultiAngleExplorer";
import { MobileAppShowcase } from "@/components/MobileAppShowcase";
import { useAuth } from "@/components/AuthContext";
import { formatHourLabel } from "@/lib/constants";

interface PlayerSummary {
  totalMatches: number;
  loyaltyPoints: number;
  nextBooking: {
    bookingCode: string;
    date: string;
    hour: number;
    field: { name: string; format: string };
  } | null;
}

interface AdminSummary {
  totalConfirmed: number;
  totalRevenueBdt: number;
  advanceCollectedBdt: number;
}

export default function HomePage() {
  const { user, openAuthModal } = useAuth();
  const [liveCounts, setLiveCounts] = useState<{ alpha: number; beta: number }>({
    alpha: 14,
    beta: 12,
  });
  const [playerStats, setPlayerStats] = useState<PlayerSummary | null>(null);
  const [adminStats, setAdminStats] = useState<AdminSummary | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    fetch(`/api/slots?date=${today}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.schedules?.length >= 2) {
          setLiveCounts({
            alpha: data.schedules[0].availableCount,
            beta: data.schedules[1].availableCount,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setPlayerStats(null);
      setAdminStats(null);
      return;
    }
    if (user.role === "ADMIN") {
      fetch("/api/admin")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.stats) setAdminStats(data.stats);
        })
        .catch(() => {});
    } else {
      fetch("/api/bookings")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.bookings)) {
            const active = data.bookings.filter(
              (b: { status: string }) => b.status === "CONFIRMED"
            );
            setPlayerStats({
              totalMatches: active.length,
              loyaltyPoints: active.length * 100,
              nextBooking: active[0] || null,
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  return (
    <div className="relative">
      {/* HERO SECTION — Borderless Editorial Full-Bleed + Ambient Color Blur */}
      <section className="relative -mt-24 flex min-h-[90vh] flex-col justify-between overflow-hidden pb-10 pt-28 sm:min-h-screen sm:pt-32">
        {/* Full-Bleed Stadium Background */}
        <motion.div
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src="/images/field-2-7v7.jpg"
            alt="TurfX Arena Indoor Pitch"
            fill
            priority
            className="object-cover object-center brightness-[0.82]"
            sizes="100vw"
          />
          {/* Seamless Left-to-Right & Bottom Atmospheric Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#040907]/95 via-[#05100b]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B09] via-transparent to-[#070B09]/70" />
        </motion.div>

        {/* Soft Ambient Color-Blur Glows Behind Text (No Box Border) */}
        <div className="pointer-events-none absolute -left-24 top-1/4 h-[420px] w-[520px] rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute left-40 top-1/2 h-[300px] w-[360px] rounded-full bg-lime-400/10 blur-[110px]" />

        {/* Main Hero Typography */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-300 backdrop-blur-xl">
              <span className="h-2 w-2 animate-ping rounded-full bg-lime-400" />
              SYLHET INDOOR ARENA • F1 ({liveCounts.alpha} OPEN) • F2 ({liveCounts.beta} OPEN)
            </div>

            <h1 className="font-display mt-5 text-4xl font-black leading-[1.02] tracking-tight text-white drop-shadow-2xl sm:mt-6 sm:text-6xl lg:text-[5.25rem]">
              PLAY UNDER{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-lime-300 to-teal-200 bg-clip-text text-transparent">
                THE LIGHTS.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-200 drop-shadow sm:text-lg">
              Two independent FIFA-grade indoor pitches in Zindabazar, Sylhet —{" "}
              <strong className="text-white">Field 1 (5v5)</strong> &amp;{" "}
              <strong className="text-white">Field 2 (7v7)</strong>. Lock your slot in seconds,
              split bills with your squad, and walk in with a QR pass.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/book">
                <MagneticButton className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 px-8 py-4 text-sm font-extrabold text-black shadow-2xl shadow-emerald-500/30 transition hover:brightness-110">
                  <Calendar className="h-4 w-4" />
                  Reserve A Pitch
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </Link>
              <Link
                href="/fields"
                className="flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-7 py-4 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-emerald-400/60 hover:bg-emerald-500/15"
              >
                5 Camera Angles
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Floating Frosted Quick-Access Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6"
        >
          <div className="grid gap-3 rounded-2xl border border-white/15 bg-black/45 p-3 backdrop-blur-2xl sm:grid-cols-3 sm:items-center sm:p-4">
            <Link
              href="/book?field=5v5"
              className="group flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 transition hover:bg-emerald-500/15"
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Field 1 • 5v5 Cage
                </div>
                <div className="font-display text-base font-bold text-white">
                  Arena Alpha • ৳2,200+
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-1 group-hover:text-emerald-400" />
            </Link>

            <Link
              href="/book?field=7v7"
              className="group flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 transition hover:bg-lime-400/15"
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-lime-400">
                  Field 2 • 7v7 Pro
                </div>
                <div className="font-display text-base font-bold text-white">
                  Arena Beta • ৳3,200+
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-1 group-hover:text-lime-400" />
            </Link>

            <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Happy Hour (10 AM – 4 PM)
                </div>
                <div className="font-display text-base font-bold text-cyan-300">
                  20% Off • bKash / Nagad 30% Lock
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ROLE-AWARE PERSONALIZED BAR (GUEST vs PLAYER vs ADMIN) */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {!user ? (
          <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/35 via-[#0D1511] to-transparent p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                TurfX Players Club
              </div>
              <div className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                Sign in to earn{" "}
                <span className="text-emerald-400">Loyalty Points</span>, manage
                bookings &amp; unlock instant{" "}
                <span className="text-lime-400">QR Gate Passes</span>
              </div>
            </div>
            <div className="flex shrink-0 gap-2.5">
              <button
                onClick={() => openAuthModal("login")}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-5 py-2.5 text-xs font-extrabold text-black transition hover:brightness-110"
              >
                Member Sign In
              </button>
              <button
                onClick={() => openAuthModal("register")}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                Join Club
              </button>
            </div>
          </div>
        ) : user.role === "ADMIN" ? (
          <div className="glass-card rounded-3xl border border-lime-400/40 bg-gradient-to-r from-lime-950/40 via-[#0D1511] to-emerald-950/40 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3 py-1 text-[11px] font-black text-black">
                  <Shield className="h-3.5 w-3.5" />
                  ADMIN COMMAND ACTIVE • {user.name.toUpperCase()}
                </span>
                <div className="mt-3 flex flex-wrap gap-6 text-sm">
                  <div>
                    <span className="text-zinc-400">Confirmed Slots:</span>{" "}
                    <strong className="font-mono text-white">
                      {adminStats?.totalConfirmed ?? "—"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-zinc-400">Total Revenue:</span>{" "}
                    <strong className="font-mono text-lime-400">
                      ৳{adminStats?.totalRevenueBdt.toLocaleString() ?? "—"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-zinc-400">Advance Collected:</span>{" "}
                    <strong className="font-mono text-emerald-400">
                      ৳{adminStats?.advanceCollectedBdt.toLocaleString() ?? "—"}
                    </strong>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-extrabold text-black hover:brightness-110"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Open Admin Console
                </Link>
                <Link
                  href="/book"
                  className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                >
                  <Lock className="h-3.5 w-3.5 text-red-400" />
                  Manage / Block Slots
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/50 via-[#0D1511] to-teal-950/30 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300">
                  <Trophy className="h-3.5 w-3.5 text-lime-400" />
                  PLAYER CLUB • {user.name.toUpperCase()}
                </span>
                <div className="mt-3 flex flex-wrap gap-6 text-sm">
                  <div>
                    <span className="text-zinc-400">Matches Booked:</span>{" "}
                    <strong className="font-mono text-white">
                      {playerStats?.totalMatches ?? 0}
                    </strong>
                  </div>
                  <div>
                    <span className="text-zinc-400">TurfX Loyalty Points:</span>{" "}
                    <strong className="font-mono text-lime-400">
                      {playerStats?.loyaltyPoints ?? 0} PTS
                    </strong>
                  </div>
                  {playerStats?.nextBooking && (
                    <div>
                      <span className="text-zinc-400">Next Kick-Off:</span>{" "}
                      <strong className="font-mono text-emerald-300">
                        {playerStats.nextBooking.field.format} • {playerStats.nextBooking.date} (
                        {formatHourLabel(playerStats.nextBooking.hour).split(" – ")[0]})
                      </strong>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {playerStats?.nextBooking && (
                  <Link
                    href={`/match/${playerStats.nextBooking.bookingCode}`}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-black hover:bg-lime-400"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    My QR Gate Pass
                  </Link>
                )}
                <Link
                  href="/my-bookings"
                  className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                >
                  All My Bookings
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* DUAL PITCH SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Two Separate Arenas • Independent Booking
              </span>
              <h2 className="font-display mt-2 text-3xl font-black text-white sm:text-4xl">
                Choose Your Battleground
              </h2>
            </div>
            <Link
              href="/fields"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-lime-300"
            >
              Compare Full Specs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeReveal>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {/* Field 1 */}
          <FadeReveal delay={0.05}>
            <TiltCard className="glass-card group overflow-hidden rounded-3xl p-3 transition hover:border-emerald-500/40">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src="/images/field-1-5v5.jpg"
                  alt="Field 1 Arena Alpha 5v5"
                  fill
                  className="object-cover transition duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute left-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black">
                  FIELD 1 • 5v5 CAGE
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-1 sm:bottom-4 sm:left-4 sm:right-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white sm:text-2xl">Arena Alpha</h3>
                    <p className="text-[11px] text-zinc-300 sm:text-xs">100ft × 65ft • FIFA 50mm Diamond Turf</p>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-mono text-base font-bold text-lime-400 sm:text-lg">৳2,200 – ৳3,000</div>
                    <div className="text-[10px] text-zinc-400 sm:text-[11px]">per hour</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between px-2 pb-2 pt-4">
                <span className="text-xs text-zinc-400">
                  Ideal for 10–12 players • High-tempo futsal
                </span>
                <Link
                  href="/book?field=5v5"
                  className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 hover:text-black"
                >
                  Book Field 1 →
                </Link>
              </div>
            </TiltCard>
          </FadeReveal>

          {/* Field 2 */}
          <FadeReveal delay={0.15}>
            <TiltCard className="glass-card group overflow-hidden rounded-3xl p-3 transition hover:border-lime-400/40">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src="/images/field-2-7v7.jpg"
                  alt="Field 2 Arena Beta 7v7"
                  fill
                  className="object-cover transition duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute left-4 top-4 rounded-full bg-lime-400 px-3 py-1 text-xs font-extrabold text-black">
                  FIELD 2 • 7v7 PRO
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-1 sm:bottom-4 sm:left-4 sm:right-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white sm:text-2xl">Arena Beta</h3>
                    <p className="text-[11px] text-zinc-300 sm:text-xs">145ft × 85ft • 55mm Shock-Pad Turf</p>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-mono text-base font-bold text-lime-400 sm:text-lg">৳3,200 – ৳4,500</div>
                    <div className="text-[10px] text-zinc-400 sm:text-[11px]">per hour</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between px-2 pb-2 pt-4">
                <span className="text-xs text-zinc-400">
                  Ideal for 14–16 players • Glass dugout benches
                </span>
                <Link
                  href="/book?field=7v7"
                  className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-lime-400 hover:text-black"
                >
                  Book Field 2 →
                </Link>
              </div>
            </TiltCard>
          </FadeReveal>
        </div>
      </section>

      {/* MULTI-ANGLE PITCH EXPLORER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeReveal>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Interactive Camera View
              </span>
              <h2 className="font-display mt-2 text-3xl font-black text-white sm:text-4xl">
                Inspect Every Angle Before Kick-Off
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Click any camera hotspot on the tactical radar to switch perspectives across Field 1,
              Field 2, and our VIP Players Lounge.
            </p>
          </div>
        </FadeReveal>

        <FadeReveal delay={0.1}>
          <MultiAngleExplorer />
        </FadeReveal>
      </section>

      {/* MOBILE APP SHOWCASE */}
      <MobileAppShowcase alphaOpen={liveCounts.alpha} betaOpen={liveCounts.beta} />

      {/* NEXT-GEN FEATURES GRID */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeReveal>
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Built For Sylhet Footballers
            </span>
            <h2 className="font-display mt-2 text-3xl font-black text-white sm:text-4xl">
              Why Squads Love TurfX Arena
            </h2>
          </div>
        </FadeReveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: DoorOpen,
              title: "AC Changing Rooms & Lockers",
              desc: "Clean, air-conditioned changing rooms, fresh shower facilities, and secure lockers for every squad.",
            },
            {
              icon: Shirt,
              title: "Pro Equipment Rental",
              desc: "Need gear? Rent FIFA-grade match balls, sanitized neon bibs, turf boots, and goalkeeper gloves on-site.",
            },
            {
              icon: Sun,
              title: "Anti-Glare LED Floodlights",
              desc: "60+ broadcast-grade overhead LED floodlights deliver crystal-clear daylight visibility for late-night matches.",
            },
            {
              icon: CloudRainWind,
              title: "100% Rain-Proof Indoor",
              desc: "High-clearance insulated roof and all-weather drainage ensure your match never gets washed out.",
            },
            {
              icon: Coffee,
              title: "Healthy Cafe & Juice Bar",
              desc: "Refuel post-match with fresh cold-pressed juices, electrolyte hydration packs, protein shakes, and snacks.",
            },
            {
              icon: Car,
              title: "Dedicated Secure Parking",
              desc: "Spacious, CCTV-monitored car and motorcycle parking right outside our Zindabazar entrance.",
            },
          ].map((item, idx) => (
            <FadeReveal key={item.title} delay={idx * 0.06}>
              <div className="glass-card h-full rounded-2xl p-6 transition hover:border-emerald-500/35">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.desc}</p>
              </div>
            </FadeReveal>
          ))}
        </div>

        <FadeReveal delay={0.2}>
          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-[#0D1511] to-lime-950/40 p-8 sm:flex-row">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-lime-400">
                <Zap className="h-4 w-4" />
                Ready To Kick Off?
              </div>
              <h3 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
                Lock Field 1 or Field 2 in Under 30 Seconds
              </h3>
            </div>
            <Link
              href="/book"
              className="shrink-0 rounded-2xl bg-gradient-to-r from-emerald-500 to-lime-400 px-7 py-4 text-sm font-extrabold text-black shadow-xl transition hover:brightness-110"
            >
              Open Live Slot Calendar →
            </Link>
          </div>
        </FadeReveal>
      </section>
    </div>
  );
}
