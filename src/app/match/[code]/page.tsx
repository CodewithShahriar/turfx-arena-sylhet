"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  Calendar,
  MapPin,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { formatHourLabel } from "@/lib/constants";
import { FadeReveal } from "@/components/Reveal";

interface MatchBooking {
  bookingCode: string;
  date: string;
  hour: number;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentStatus: string;
  transactionId?: string | null;
  status: string;
  addonsJson: string;
  teamName: string | null;
  squadCount: number;
  field: { name: string; format: string; dimensions: string };
}

function MatchInviteInner() {
  const params = useParams<{ code: string }>();
  const code = params.code;

  const [booking, setBooking] = useState<MatchBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadMatch = useCallback(async () => {
    try {
      const res = await fetch(`/api/bookings/${code}`);
      if (res.ok) {
        const data = await res.json();
        setBooking(data.booking);
      }
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    loadMatch();
  }, [loadMatch]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Match Not Found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Check your booking code ({code}) and try again.
        </p>
      </div>
    );
  }

  const splitBase = Math.max(booking.squadCount, 1);
  const perHeadBdt = Math.ceil(booking.totalPriceBdt / splitBase);
  const addons: string[] = JSON.parse(booking.addonsJson || "[]");

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black">
                  {booking.field.name} • {booking.field.format}
                </span>
                <span className="font-mono text-xs font-bold text-lime-400">
                  #{booking.bookingCode}
                </span>
              </div>
              <h1 className="font-display mt-3 text-3xl font-black text-white">
                {booking.teamName || "Matchday Squad"}
              </h1>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-400" />
                  {booking.date} • {formatHourLabel(booking.hour)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-400" />
                  Aided School Road, Zindabazar, Sylhet
                </span>
              </div>
              {booking.transactionId && (
                <div className="mt-2 font-mono text-xs text-emerald-300">
                  TrxID: {booking.transactionId} ({booking.paymentStatus})
                </div>
              )}
              {addons.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {addons.map((a) => (
                    <span
                      key={a}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white p-3 text-black">
              <QRCodeSVG value={`TURFX:${booking.bookingCode}`} size={116} />
              <span className="mt-1.5 font-mono text-[10px] font-bold">
                GATE PASS {booking.bookingCode}
              </span>
            </div>
          </div>

          {/* Split-Bill Strip */}
          <div className="mt-6 grid gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 sm:grid-cols-3">
            <div>
              <div className="text-xs text-zinc-400">Total Match Fee</div>
              <div className="font-mono text-xl font-bold text-white">
                ৳{booking.totalPriceBdt}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-400">Due at Venue</div>
              <div className="font-mono text-xl font-bold text-emerald-300">
                ৳{Math.max(0, booking.totalPriceBdt - booking.advancePaidBdt)}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-400">
                Split ({splitBase} players)
              </div>
              <div className="font-mono text-xl font-bold text-lime-400">
                ৳{perHeadBdt} / player
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            {copied ? <Check className="h-4 w-4 text-lime-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "Match Pass Link Copied!" : "Share Gate Pass in Messenger / WhatsApp"}
          </button>
        </div>
      </FadeReveal>
    </div>
  );
}

export default function MatchInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <MatchInviteInner />
    </Suspense>
  );
}
