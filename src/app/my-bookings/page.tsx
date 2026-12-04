"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  QrCode,
  XCircle,
  Loader2,
  ArrowRight,
  Trophy,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { formatHourLabel } from "@/lib/constants";
import { FadeReveal } from "@/components/Reveal";

interface BookingItem {
  id: string;
  bookingCode: string;
  date: string;
  hour: number;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  status: string;
  teamName: string | null;
  field: { name: string; format: string };
}

function getHoursUntilKickoff(dateStr: string, hour: number): number {
  const kickoff = new Date(`${dateStr}T${String(hour).padStart(2, "0")}:00:00`);
  return (kickoff.getTime() - Date.now()) / (1000 * 60 * 60);
}

export default function MyBookingsPage() {
  const { user, loading: authLoading, openAuthModal, refreshUser } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (user) loadBookings();
      else setLoading(false);
    }
  }, [authLoading, user, loadBookings]);

  async function confirmCancelBooking() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${cancelTarget.bookingCode}`, {
        method: "PATCH",
      });
      if (res.ok) {
        setCancelTarget(null);
        await loadBookings();
        await refreshUser();
      }
    } finally {
      setCancelling(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <QrCode className="mx-auto h-12 w-12 text-emerald-400" />
        <h1 className="font-display mt-4 text-3xl font-black text-white">
          Sign In To View Player Dashboard
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Access your QR gate entry passes, Loyalty Points, and upcoming Field 1 &amp; Field 2
          bookings.
        </p>
        <button
          onClick={() => openAuthModal("login")}
          className="mt-6 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-6 py-3 text-sm font-extrabold text-black"
        >
          Member Sign In
        </button>
      </div>
    );
  }

  const points = user?.loyaltyPoints ?? 0;
  const progressPct = Math.min(100, Math.round((points / 200) * 100));
  const cancelHoursLeft = cancelTarget
    ? getHoursUntilKickoff(cancelTarget.date, cancelTarget.hour)
    : 0;
  const isRefundEligible = cancelHoursLeft >= 6;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Player Dashboard
            </span>
            <h1 className="font-display mt-2 text-3xl font-black text-white sm:text-4xl">
              My Bookings, QR Passes &amp; Rewards
            </h1>
          </div>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-black hover:bg-lime-400"
          >
            Book Another Slot <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </FadeReveal>

      {/* Loyalty Points Card */}
      <FadeReveal delay={0.05}>
        <div className="glass-card mt-6 flex flex-col justify-between gap-5 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/45 via-[#0D1511] to-lime-950/25 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-400">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                TurfX Loyalty Rewards
              </div>
              <div className="font-display mt-0.5 text-2xl font-black text-white">
                {points} PTS{" "}
                <span className="text-sm font-medium text-zinc-400">
                  ({points >= 200 ? "৳200 Discount Ready!" : `${200 - points} PTS to ৳200 Off`})
                </span>
              </div>
              <div className="mt-2 h-2 w-56 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-300">
            <div>• Earn +100 PTS per confirmed booking</div>
            <div>• Redeem 200 PTS for ৳200 off at checkout</div>
          </div>
        </div>
      </FadeReveal>

      {loading ? (
        <div className="flex h-56 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-card mt-8 rounded-3xl p-12 text-center">
          <p className="text-base font-medium text-zinc-300">No bookings yet.</p>
          <Link
            href="/book"
            className="mt-4 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-black"
          >
            Book Field 1 or Field 2
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              className={`glass-card flex flex-col justify-between rounded-3xl p-5 ${
                b.status === "CANCELLED" ? "opacity-55" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      {b.field.name} ({b.field.format})
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.status === "CONFIRMED"
                          ? "bg-lime-400/20 text-lime-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <h2 className="font-display mt-2.5 text-xl font-bold text-white">
                    {b.teamName || "Matchday Squad"}
                  </h2>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    {b.date} • {formatHourLabel(b.hour)}
                  </div>
                  <div className="mt-2 font-mono text-xs text-zinc-300">
                    Code: <strong className="text-lime-400">{b.bookingCode}</strong> • Paid ৳
                    {b.advancePaidBdt} / ৳{b.totalPriceBdt} ({b.paymentStatus})
                  </div>
                  {b.transactionId && (
                    <div className="mt-0.5 font-mono text-[11px] text-emerald-400">
                      {b.paymentMethod} TrxID: {b.transactionId}
                    </div>
                  )}
                </div>

                {b.status === "CONFIRMED" && (
                  <div className="rounded-xl bg-white p-2">
                    <QRCodeSVG value={`TURFX:${b.bookingCode}`} size={76} />
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <Link
                  href={`/match/${b.bookingCode}`}
                  className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-black"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  View Gate Pass &amp; Split-Bill
                </Link>

                {b.status === "CONFIRMED" && (
                  <button
                    onClick={() => setCancelTarget(b)}
                    className="flex items-center gap-1 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Slot
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel & Refund Warning Modal */}
      <AnimatePresence>
        {cancelTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="glass-card w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    isRefundEligible
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {isRefundEligible ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <AlertTriangle className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-xl font-black text-white">
                    Cancel Booking {cancelTarget.bookingCode}?
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {cancelTarget.field.name} • {cancelTarget.date} •{" "}
                    {formatHourLabel(cancelTarget.hour)}
                  </p>
                </div>
              </div>

              <div
                className={`mt-5 rounded-2xl border p-4 text-xs leading-relaxed ${
                  isRefundEligible
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-red-500/35 bg-red-500/10 text-red-200"
                }`}
              >
                {isRefundEligible ? (
                  <>
                    <strong>100% Refund Eligible:</strong> You are cancelling more than 6 hours
                    before kick-off. Your paid amount of{" "}
                    <strong className="font-mono">৳{cancelTarget.advancePaidBdt}</strong> will
                    be refunded via {cancelTarget.paymentMethod} within 24 hours.
                  </>
                ) : (
                  <>
                    <strong>Non-Refundable Warning:</strong> Kick-off is in less than 6 hours.
                    Per TurfX Arena policy, cancelling now will{" "}
                    <strong>forfeit your advance payment of ৳{cancelTarget.advancePaidBdt}</strong>
                    .
                  </>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setCancelTarget(null)}
                  className="rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold text-white hover:bg-white/10"
                >
                  Keep Booking
                </button>
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={confirmCancelBooking}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-red-500 py-3 text-xs font-extrabold text-white hover:bg-red-600 disabled:opacity-60"
                >
                  {cancelling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Yes, Cancel Slot
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
