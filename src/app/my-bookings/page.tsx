"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Calendar, QrCode, XCircle, Loader2, ArrowRight } from "lucide-react";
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
  status: string;
  teamName: string | null;
  field: { name: string; format: string };
  rsvps: { id: string; status: string }[];
}

export default function MyBookingsPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  async function cancelBooking(code: string) {
    const res = await fetch(`/api/bookings/${code}`, { method: "PATCH" });
    if (res.ok) loadBookings();
  }

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <QrCode className="mx-auto h-12 w-12 text-emerald-400" />
        <h1 className="font-display mt-4 text-3xl font-black text-white">
          Sign In To View Your Match Passes
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Access your QR gate entry passes, split-bill links, and upcoming Field 1 &amp; Field 2
          bookings.
        </p>
        <button
          onClick={() => openAuthModal("login")}
          className="mt-6 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-6 py-3 text-sm font-extrabold text-black"
        >
          Sign In / Demo Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Player Dashboard
            </span>
            <h1 className="font-display mt-2 text-3xl font-black text-white sm:text-4xl">
              My Bookings &amp; QR Passes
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
                    onClick={() => cancelBooking(b.bookingCode)}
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
    </div>
  );
}
