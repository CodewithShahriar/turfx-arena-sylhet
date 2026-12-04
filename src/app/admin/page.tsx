"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Shield,
  Lock,
  Unlock,
  CheckCircle2,
  Loader2,
  DollarSign,
  XCircle,
  Search,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { SLOT_HOURS, formatHourLabel } from "@/lib/constants";

interface AdminBooking {
  id: string;
  bookingCode: string;
  date: string;
  hour: number;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string | null;
  teamName: string | null;
  addonsJson: string;
  status: string;
  field: { name: string; format: string };
  user: { name: string; email: string; phone: string };
}

interface AdminData {
  stats: {
    totalConfirmed: number;
    totalRevenueBdt: number;
    advanceCollectedBdt: number;
    field1Count: number;
    field2Count: number;
  };
  fields: { id: string; name: string; format: string }[];
  bookings: AdminBooking[];
  blockedSlots: {
    id: string;
    date: string;
    hour: number;
    reason: string;
    field: { name: string; format: string };
  }[];
  tournaments: {
    id: string;
    teamName: string;
    captainName: string;
    phone: string;
    format: string;
    tournamentName: string;
    status: string;
  }[];
}

export default function AdminPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);

  const [blockFieldId, setBlockFieldId] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [blockHour, setBlockHour] = useState(18);
  const [blockReason, setBlockReason] = useState("Turf Maintenance");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "CONFIRMED" | "CANCELLED">("ALL");

  useEffect(() => {
    setBlockDate(new Date().toISOString().slice(0, 10));
  }, []);

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.fields?.length > 0 && !blockFieldId) {
          setBlockFieldId(json.fields[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [blockFieldId]);

  useEffect(() => {
    if (!authLoading && user?.role === "ADMIN") {
      loadAdmin();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user, loadAdmin]);

  async function adminAction(payload: Record<string, unknown>) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    loadAdmin();
  }

  const filteredBookings = useMemo(() => {
    if (!data?.bookings) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.user.name.toLowerCase().includes(q) ||
        b.user.phone.toLowerCase().includes(q) ||
        (b.teamName || "").toLowerCase().includes(q) ||
        (b.transactionId || "").toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, statusFilter]);

  if (!authLoading && (!user || user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Shield className="mx-auto h-12 w-12 text-lime-400" />
        <h1 className="font-display mt-4 text-3xl font-black text-white">
          Admin Console Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Sign in with the Demo Admin account (<code className="text-lime-300">admin@turfx.bd</code>)
          to manage Field 1 &amp; Field 2 slots, cancel bookings, and verify payments.
        </p>
        <button
          onClick={() => openAuthModal("login")}
          className="mt-6 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-6 py-3 text-sm font-extrabold text-black"
        >
          Sign In as Admin
        </button>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/15 px-3 py-1 text-xs font-bold text-lime-300">
            <Shield className="h-3.5 w-3.5" />
            TURFX OWNER CONSOLE
          </span>
          <h1 className="font-display mt-2 text-3xl font-black text-white">
            Arena Operations &amp; Booked Slots
          </h1>
        </div>
        <Link
          href="/book"
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
        >
          Open Live Calendar →
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-zinc-400">Confirmed Bookings</div>
          <div className="font-display mt-1 text-3xl font-black text-white">
            {data.stats.totalConfirmed}
          </div>
          <div className="mt-1 text-xs text-emerald-400">
            F1 (5v5): {data.stats.field1Count} • F2 (7v7): {data.stats.field2Count}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-zinc-400">Total Booking Value</div>
          <div className="font-mono mt-1 text-3xl font-black text-lime-400">
            ৳{data.stats.totalRevenueBdt.toLocaleString()}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-zinc-400">Advance Collected</div>
          <div className="font-mono mt-1 text-3xl font-black text-emerald-400">
            ৳{data.stats.advanceCollectedBdt.toLocaleString()}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-zinc-400">Due at Venue</div>
          <div className="font-mono mt-1 text-3xl font-black text-amber-300">
            ৳{(data.stats.totalRevenueBdt - data.stats.advanceCollectedBdt).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Slot Blocker */}
      <div className="glass-card mt-8 rounded-3xl p-6">
        <h2 className="font-display flex items-center gap-2 text-xl font-bold text-white">
          <Lock className="h-5 w-5 text-red-400" />
          Block Slot for Maintenance / Offline Booking
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={blockFieldId}
            onChange={(e) => setBlockFieldId(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2.5 text-xs text-white"
          >
            {data.fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.format})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2.5 text-xs text-white"
          />
          <select
            value={blockHour}
            onChange={(e) => setBlockHour(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2.5 text-xs text-white"
          >
            {SLOT_HOURS.map((h) => (
              <option key={h} value={h}>
                {formatHourLabel(h)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Reason"
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2.5 text-xs text-white"
          />
          <button
            onClick={() =>
              adminAction({
                action: "BLOCK_SLOT",
                fieldId: blockFieldId,
                date: blockDate,
                hour: blockHour,
                reason: blockReason,
              })
            }
            className="rounded-xl bg-red-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-600"
          >
            Block Slot
          </button>
        </div>

        {data.blockedSlots.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {data.blockedSlots.map((bs) => (
              <div
                key={bs.id}
                className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-200"
              >
                <span>
                  {bs.field.format} • {bs.date} • {formatHourLabel(bs.hour)} ({bs.reason})
                </span>
                <button
                  onClick={() => adminAction({ action: "UNBLOCK_SLOT", id: bs.id })}
                  className="text-white hover:text-lime-300"
                  title="Unblock"
                >
                  <Unlock className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bookings Table with Search, Booker Details & Cancel/Verify Actions */}
      <div className="glass-card mt-8 overflow-hidden rounded-3xl p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="font-display text-xl font-bold text-white">
            All Slot Bookings ({filteredBookings.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-3 py-2">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search name, phone, code, TrxID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 bg-transparent text-xs text-white placeholder-zinc-500 outline-none"
              />
            </div>

            <div className="flex rounded-xl border border-white/10 bg-black/50 p-1 text-[11px] font-bold">
              {(["ALL", "CONFIRMED", "CANCELLED"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    statusFilter === st
                      ? "bg-emerald-500 text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-white/10 text-zinc-400">
              <tr>
                <th className="pb-3">Code</th>
                <th className="pb-3">Pitch</th>
                <th className="pb-3">Date &amp; Time</th>
                <th className="pb-3">Booked By (Player &amp; Squad)</th>
                <th className="pb-3">Payment &amp; TrxID</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredBookings.map((b) => {
                const addons: string[] = JSON.parse(b.addonsJson || "[]");
                return (
                  <tr key={b.id} className="text-zinc-200">
                    <td className="py-3.5 font-mono font-bold text-lime-400">
                      <Link
                        href={`/match/${b.bookingCode}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        {b.bookingCode}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                    <td className="py-3.5">
                      <div className="font-semibold text-white">{b.field.name}</div>
                      <div className="text-[10px] text-zinc-400">{b.field.format}</div>
                    </td>
                    <td className="py-3.5 font-mono">
                      <div>{b.date}</div>
                      <div className="text-[11px] text-zinc-400">
                        {formatHourLabel(b.hour)}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <div className="font-bold text-white">{b.user.name}</div>
                      <div className="font-mono text-[11px] text-emerald-400">
                        {b.user.phone}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {b.user.email}
                        {b.teamName ? ` • ${b.teamName}` : ""}
                      </div>
                      {addons.length > 0 && (
                        <div className="mt-0.5 text-[10px] text-lime-300">
                          +{addons.join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 font-mono">
                      <div>
                        ৳{b.advancePaidBdt}/৳{b.totalPriceBdt} ({b.paymentStatus})
                      </div>
                      {b.transactionId && (
                        <div className="text-[10px] text-emerald-400">
                          {b.paymentMethod}: {b.transactionId}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          b.status === "CONFIRMED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {b.status === "CONFIRMED" && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {b.paymentStatus === "PENDING_VERIFY" && (
                            <button
                              onClick={() =>
                                adminAction({ action: "VERIFY_PAYMENT", bookingId: b.id })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-400 hover:text-black"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Verify TrxID
                            </button>
                          )}
                          {b.paymentStatus !== "PAID" && (
                            <button
                              onClick={() =>
                                adminAction({ action: "MARK_PAID", bookingId: b.id })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black"
                            >
                              <DollarSign className="h-3 w-3" />
                              Full Paid
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Cancel booking ${b.bookingCode} for ${b.user.name}? This will re-open the slot.`
                                )
                              ) {
                                adminAction({ action: "CANCEL_BOOKING", bookingId: b.id });
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-bold text-red-300 hover:bg-red-500 hover:text-white"
                          >
                            <XCircle className="h-3 w-3" />
                            Cancel Slot
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tournament Approvals */}
      {data.tournaments.length > 0 && (
        <div className="glass-card mt-8 rounded-3xl p-6">
          <h2 className="font-display mb-4 text-xl font-bold text-white">
            Tournament Registrations
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {data.tournaments.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 p-4 text-xs"
              >
                <div>
                  <div className="font-bold text-white">
                    {t.teamName} ({t.format})
                  </div>
                  <div className="text-zinc-400">
                    {t.tournamentName} • {t.captainName} ({t.phone})
                  </div>
                </div>
                {t.status === "APPROVED" ? (
                  <span className="flex items-center gap-1 font-bold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Approved
                  </span>
                ) : (
                  <button
                    onClick={() =>
                      adminAction({ action: "APPROVE_TOURNAMENT", id: t.id })
                    }
                    className="rounded-lg bg-lime-400 px-3 py-1.5 font-bold text-black"
                  >
                    Approve
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
