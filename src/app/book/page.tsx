"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  Copy,
  Check,
  Loader2,
  Lock,
  Unlock,
  Flame,
  ArrowRight,
  X,
  XCircle,
  DollarSign,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BOOKING_ADDONS, formatHourLabel } from "@/lib/constants";
import { useAuth } from "@/components/AuthContext";
import { FadeReveal } from "@/components/Reveal";
import { BookingPolicyFaq } from "@/components/BookingPolicyFaq";

interface FieldInfo {
  id: string;
  slug: string;
  name: string;
  format: string;
  dimensions: string;
  basePriceBdt: number;
  peakPriceBdt: number;
}

interface AdminBookingDetail {
  id: string;
  bookingCode: string;
  teamName: string | null;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string | null;
  user: { name: string; phone: string; email: string } | null;
}

interface SlotItem {
  hour: number;
  label: string;
  priceBdt: number;
  tier: "PEAK" | "HAPPY_HOUR" | "STANDARD";
  status: "AVAILABLE" | "BOOKED" | "BLOCKED";
  blockId: string | null;
  blockReason: string | null;
  adminBooking: AdminBookingDetail | null;
}

interface ScheduleGroup {
  field: FieldInfo;
  availableCount: number;
  slots: SlotItem[];
}

interface ConfirmedBooking {
  bookingCode: string;
  date: string;
  hour: number;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentMethod: string;
  squadCount: number;
  field: FieldInfo;
}

function getNext30Days() {
  const days: { value: string; label: string; sub: string }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? "Today"
        : i === 1
        ? "Tomorrow"
        : d.toLocaleDateString("en-US", { weekday: "short" });
    const sub = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    days.push({ value, label, sub });
  }
  return days;
}

function BookPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialFieldParam = searchParams.get("field");
  const { user, openAuthModal } = useAuth();

  const days = useMemo(() => getNext30Days(), []);
  const dateScrollRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState(days[0].value);

  function scrollDates(dir: "left" | "right") {
    dateScrollRef.current?.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  }
  const [schedules, setSchedules] = useState<ScheduleGroup[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [activeTab, setActiveTab] = useState<"ALL" | "5v5" | "7v7">(
    initialFieldParam === "5v5"
      ? "5v5"
      : initialFieldParam === "7v7"
      ? "7v7"
      : "ALL"
  );

  // Selected slot
  const [selectedField, setSelectedField] = useState<FieldInfo | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  // Checkout options
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [teamName, setTeamName] = useState("");
  const [squadCount, setSquadCount] = useState(10);
  const [useLoyaltyDiscount, setUseLoyaltyDiscount] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"BKASH" | "NAGAD" | "CARD">("BKASH");
  const [payFull, setPayFull] = useState(false);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [copied, setCopied] = useState(false);
  const [blockingHour, setBlockingHour] = useState<string | null>(null);
  const [inspectedSlot, setInspectedSlot] = useState<{
    field: FieldInfo;
    slot: SlotItem;
  } | null>(null);
  const [adminActionLoading, setAdminActionLoading] = useState(false);

  async function adminSlotAction(payload: Record<string, unknown>) {
    setAdminActionLoading(true);
    try {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await fetchSlots(selectedDate);
      setInspectedSlot(null);
    } finally {
      setAdminActionLoading(false);
    }
  }

  async function adminQuickBlock(fieldId: string, hour: number) {
    setBlockingHour(`${fieldId}_${hour}`);
    try {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "BLOCK_SLOT",
          fieldId,
          date: selectedDate,
          hour,
          reason: "Admin Quick-Lock",
        }),
      });
      await fetchSlots(selectedDate);
    } finally {
      setBlockingHour(null);
    }
  }

  const fetchSlots = useCallback(async (date: string) => {
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/slots?date=${date}`);
      const data = await res.json();
      setSchedules(data.schedules || []);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots(selectedDate);
    setSelectedSlot(null);
    setSelectedField(null);
  }, [selectedDate, fetchSlots]);

  function toggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const addonsTotal = selectedAddons.reduce((sum, id) => {
    const found = BOOKING_ADDONS.find((a) => a.id === id);
    return sum + (found ? found.priceBdt : 0);
  }, 0);

  const loyaltyDiscount =
    useLoyaltyDiscount && (user?.loyaltyPoints || 0) >= 200 ? 200 : 0;
  const totalPrice = Math.max(
    500,
    (selectedSlot?.priceBdt || 0) + addonsTotal - loyaltyDiscount
  );
  const payableNow = payFull
    ? totalPrice
    : Math.round((totalPrice * 0.3) / 50) * 50;
  const perPlayerCost = squadCount > 0 ? Math.ceil(totalPrice / squadCount) : totalPrice;

  async function handleConfirmBooking() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!selectedField || !selectedSlot) return;

    setBookingLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fieldId: selectedField.id,
          date: selectedDate,
          hour: selectedSlot.hour,
          paymentMethod,
          payFull,
          addons: selectedAddons,
          teamName,
          squadCount,
          useLoyaltyDiscount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not initiate payment");
        fetchSlots(selectedDate);
        return;
      }

      if (data.redirectUrl) {
        if (data.redirectUrl.startsWith("http")) {
          window.location.href = data.redirectUrl;
        } else {
          router.push(data.redirectUrl);
        }
        return;
      }

      setConfirmed(data.booking);
      setSelectedSlot(null);
      setSelectedField(null);
      fetchSlots(selectedDate);
    } catch {
      setError("Network error while initiating payment.");
    } finally {
      setBookingLoading(false);
    }
  }

  const visibleSchedules = schedules.filter((s) =>
    activeTab === "ALL" ? true : s.field.format === activeTab
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      <FadeReveal>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <Calendar className="h-3.5 w-3.5" />
              Real-Time Dual-Pitch Engine
            </span>
            <h1 className="font-display mt-3 text-3xl font-black text-white sm:text-5xl">
              Book Field 1 (5v5) or Field 2 (7v7)
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Both indoor fields run on independent schedules. Pick your date, choose an open
              hour, and lock it with 30% bKash/Nagad advance.
            </p>
          </div>

          {/* Pitch Filter Tabs */}
          <div className="grid w-full grid-cols-3 items-center gap-1.5 rounded-2xl border border-white/10 bg-black/50 p-1.5 sm:flex sm:w-auto">
            {[
              { id: "ALL", label: "Both Pitches" },
              { id: "5v5", label: "Field 1 (5v5)" },
              { id: "7v7", label: "Field 2 (7v7)" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as "ALL" | "5v5" | "7v7")}
                className={`rounded-xl px-2.5 py-2 text-center text-[11px] font-bold transition sm:px-4 sm:text-xs ${
                  activeTab === tab.id
                    ? "bg-emerald-500 text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </FadeReveal>

      {/* Role Indicator Banner on Booking Page */}
      {user?.role === "ADMIN" ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-400/35 bg-lime-400/10 px-4 py-3 text-xs text-lime-200">
          <span>
            <strong>Admin Mode Active:</strong> You can 1-click lock any open slot below for
            maintenance or walk-in phone bookings.
          </span>
          <Link href="/admin" className="font-bold text-lime-300 underline">
            Go to Admin Console →
          </Link>
        </div>
      ) : user ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <span>
            <strong>Player Member ({user.name}):</strong> Earn +100 TurfX Loyalty Points &amp;
            instant QR Gate Pass on every booking.
          </span>
          <Link href="/my-bookings" className="font-bold text-emerald-300 underline">
            My Passes →
          </Link>
        </div>
      ) : null}

      {/* Full-Month (30-Day) Date Selector Strip with Left/Right Arrows */}
      <div className="mt-8 flex items-center gap-2">
        <button
          type="button"
          onClick={() => scrollDates("left")}
          aria-label="Previous dates"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={dateScrollRef}
          className="flex flex-1 items-center gap-2.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {days.map((d) => {
            const active = selectedDate === d.value;
            return (
              <button
                key={d.value}
                type="button"
                onClick={() => setSelectedDate(d.value)}
                className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                  active
                    ? "border-emerald-400 bg-emerald-500/20 text-white shadow-lg shadow-emerald-950/50"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                }`}
              >
                <div className="text-xs font-bold">{d.label}</div>
                <div className="font-mono text-[11px] opacity-80">{d.sub}</div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollDates("right")}
          aria-label="Next dates"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="hidden shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-black/40 px-3 py-2 sm:flex">
          <Calendar className="h-4 w-4 text-emerald-400" />
          <input
            type="date"
            value={selectedDate}
            min={days[0].value}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent font-mono text-xs text-white outline-none"
          />
        </div>
      </div>

      {/* Main Grid: Slots + Sticky Checkout */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Independent Field Columns */}
        <div className="space-y-8 lg:col-span-8">
          {loadingSlots ? (
            <div className="glass-card flex h-64 items-center justify-center rounded-3xl">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
            </div>
          ) : (
            visibleSchedules.map((group) => (
              <div key={group.field.id} className="glass-card rounded-3xl p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-black ${
                          group.field.format === "5v5" ? "bg-emerald-400" : "bg-lime-400"
                        }`}
                      >
                        {group.field.format}
                      </span>
                      <h2 className="font-display text-2xl font-bold text-white">
                        {group.field.name}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {group.field.dimensions} • Standard ৳{group.field.basePriceBdt} • Peak ৳
                      {group.field.peakPriceBdt}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300">
                    {group.availableCount} / {group.slots.length} Open
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {group.slots.map((slot) => {
                    const isSelected =
                      selectedField?.id === group.field.id &&
                      selectedSlot?.hour === slot.hour;
                    const isAvailable = slot.status === "AVAILABLE";
                    const isAdminBooked =
                      user?.role === "ADMIN" &&
                      slot.status === "BOOKED" &&
                      slot.adminBooking;

                    return (
                      <div key={slot.hour} className="relative">
                        <button
                          type="button"
                          disabled={!isAvailable && !isAdminBooked}
                          onClick={() => {
                            if (isAdminBooked) {
                              setInspectedSlot({ field: group.field, slot });
                              return;
                            }
                            setSelectedField(group.field);
                            setSelectedSlot(slot);
                            setSquadCount(group.field.format === "5v5" ? 10 : 14);
                            setError("");
                          }}
                          className={`w-full rounded-2xl border p-3 text-left transition ${
                            isSelected
                              ? "border-lime-400 bg-lime-400/20 ring-2 ring-lime-400/40"
                              : isAvailable
                              ? "border-white/10 bg-white/[0.03] hover:border-emerald-400/60 hover:bg-emerald-500/10"
                              : isAdminBooked
                              ? "border-amber-400/35 bg-amber-500/10 hover:border-amber-400 hover:bg-amber-500/20"
                              : "cursor-not-allowed border-white/5 bg-black/50 opacity-55"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-white">
                              {slot.label.split(" – ")[0]}
                            </span>
                            {slot.tier === "PEAK" && isAvailable && (
                              <Flame className="h-3.5 w-3.5 text-amber-400" />
                            )}
                            {slot.tier === "HAPPY_HOUR" && isAvailable && (
                              <span className="rounded bg-cyan-400/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                                -20%
                              </span>
                            )}
                            {slot.status === "BLOCKED" && (
                              <Lock className="h-3.5 w-3.5 text-red-400" />
                            )}
                            {isAdminBooked && (
                              <Shield className="h-3.5 w-3.5 text-amber-300" />
                            )}
                          </div>

                          <div className="mt-1.5 flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold text-emerald-400">
                              ৳{slot.priceBdt}
                            </span>
                            <span className="text-[10px] font-medium uppercase text-zinc-400">
                              {slot.status === "AVAILABLE"
                                ? isSelected
                                  ? "Selected"
                                  : "Open"
                                : isAdminBooked
                                ? slot.adminBooking?.user?.name.split(" ")[0] || "Booked"
                                : slot.status}
                            </span>
                          </div>
                        </button>
                        {user?.role === "ADMIN" && isAvailable && (
                          <button
                            type="button"
                            disabled={blockingHour === `${group.field.id}_${slot.hour}`}
                            onClick={() => adminQuickBlock(group.field.id, slot.hour)}
                            className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 py-1 text-[10px] font-bold text-red-300 hover:bg-red-500/20"
                          >
                            <Lock className="h-3 w-3" />
                            {blockingHour === `${group.field.id}_${slot.hour}`
                              ? "Locking..."
                              : "Admin Lock"}
                          </button>
                        )}
                        {user?.role === "ADMIN" &&
                          slot.status === "BLOCKED" &&
                          slot.blockId && (
                            <button
                              type="button"
                              onClick={() =>
                                adminSlotAction({
                                  action: "UNBLOCK_SLOT",
                                  id: slot.blockId,
                                })
                              }
                              className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/20"
                            >
                              <Unlock className="h-3 w-3" />
                              Unblock Slot
                            </button>
                          )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Sticky Checkout Panel */}
        <div className="lg:col-span-4">
          <div className="glass-card sticky top-28 rounded-3xl p-6">
            <h3 className="font-display text-xl font-bold text-white">Match Checkout</h3>

            {!selectedSlot || !selectedField ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-black/30 p-8 text-center">
                <Clock className="mx-auto h-8 w-8 text-zinc-500" />
                <p className="mt-3 text-sm font-medium text-zinc-300">
                  Select an open time slot
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Choose any available hour on Field 1 (5v5) or Field 2 (7v7) to configure
                  add-ons and lock your pitch.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                {/* Selected Summary */}
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-emerald-300">
                      {selectedField.name} ({selectedField.format})
                    </span>
                    <span className="font-mono text-xs text-zinc-300">{selectedDate}</span>
                  </div>
                  <div className="font-display mt-1 text-lg font-bold text-white">
                    {selectedSlot.label}
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-lime-400">
                    Pitch Fee: ৳{selectedSlot.priceBdt}
                  </div>
                </div>

                {/* Team & Squad Split */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-zinc-400">
                      Team / Squad Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Gulshan Warriors"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5">
                    <span className="flex items-center gap-1.5 text-xs text-zinc-300">
                      <Users className="h-4 w-4 text-emerald-400" />
                      Squad Size (Split-Bill)
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={2}
                        max={22}
                        value={squadCount}
                        onChange={(e) => setSquadCount(Number(e.target.value) || 10)}
                        className="w-14 rounded-lg border border-white/15 bg-black px-2 py-1 text-center font-mono text-xs text-white outline-none"
                      />
                      <span className="font-mono text-xs font-bold text-lime-400">
                        ৳{perPlayerCost}/head
                      </span>
                    </div>
                  </div>
                </div>

                {/* Add-ons */}
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Optional Match Add-ons
                  </div>
                  <div className="space-y-1.5">
                    {BOOKING_ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                            active
                              ? "border-emerald-400/60 bg-emerald-500/15 text-white"
                              : "border-white/10 bg-black/30 text-zinc-400 hover:text-white"
                          }`}
                        >
                          <span>{addon.name}</span>
                          <span className="font-mono font-semibold text-emerald-400">
                            +৳{addon.priceBdt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Loyalty Points Redemption */}
                {user && (user.loyaltyPoints || 0) >= 200 && (
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-lime-400/35 bg-lime-400/10 p-3">
                    <div>
                      <div className="text-xs font-bold text-lime-300">
                        Redeem 200 Loyalty Points
                      </div>
                      <div className="text-[11px] text-zinc-300">
                        You have {user.loyaltyPoints} PTS • Instant ৳200 discount
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={useLoyaltyDiscount}
                      onChange={(e) => setUseLoyaltyDiscount(e.target.checked)}
                      className="h-4 w-4 accent-lime-400"
                    />
                  </label>
                )}

                {/* Payment Method & 30% Advance */}
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Payment Method
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["BKASH", "NAGAD", "CARD"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`rounded-xl border py-2 text-xs font-bold transition ${
                          paymentMethod === m
                            ? "border-emerald-400 bg-emerald-500/20 text-white"
                            : "border-white/10 bg-black/40 text-zinc-400"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPayFull(false)}
                      className={`rounded-xl border p-2.5 text-left text-xs transition ${
                        !payFull
                          ? "border-lime-400 bg-lime-400/15 text-white"
                          : "border-white/10 bg-black/30 text-zinc-400"
                      }`}
                    >
                      <div className="font-bold">30% Advance</div>
                      <div className="font-mono text-[11px] text-lime-300">
                        Rest at venue
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFull(true)}
                      className={`rounded-xl border p-2.5 text-left text-xs transition ${
                        payFull
                          ? "border-lime-400 bg-lime-400/15 text-white"
                          : "border-white/10 bg-black/30 text-zinc-400"
                      }`}
                    >
                      <div className="font-bold">100% Full Pay</div>
                      <div className="font-mono text-[11px] text-emerald-300">
                        Fastest check-in
                      </div>
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                    {error}
                  </div>
                )}

                {/* Totals + Submit */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Total Match Value</span>
                    <span className="font-mono text-white">৳{totalPrice}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-sm font-bold text-white">
                    <span>Payable Now ({paymentMethod})</span>
                    <span className="font-mono text-lg text-lime-400">৳{payableNow}</span>
                  </div>

                  <button
                    type="button"
                    disabled={bookingLoading}
                    onClick={handleConfirmBooking}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-lime-400 py-3.5 text-sm font-extrabold text-black shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
                  >
                    {bookingLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {user ? "Confirm & Lock Slot" : "Sign In to Confirm"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Policy & FAQ Accordions */}
      <BookingPolicyFaq />

      {/* Admin Booked-Slot Inspector Modal */}
      <AnimatePresence>
        {inspectedSlot && inspectedSlot.slot.adminBooking && (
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
              className="glass-card relative w-full max-w-md rounded-3xl p-6"
            >
              <button
                onClick={() => setInspectedSlot(null)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/20 px-3 py-1 text-[11px] font-bold text-lime-300">
                <Shield className="h-3.5 w-3.5" />
                ADMIN BOOKED SLOT INSPECTOR
              </span>

              <h3 className="font-display mt-3 text-2xl font-black text-white">
                {inspectedSlot.field.name} ({inspectedSlot.field.format})
              </h3>
              <p className="font-mono text-xs text-zinc-400">
                {selectedDate} • {inspectedSlot.slot.label}
              </p>

              <div className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-black/45 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Booking Code:</span>
                  <span className="font-mono font-bold text-lime-400">
                    {inspectedSlot.slot.adminBooking.bookingCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Booked By:</span>
                  <span className="font-bold text-white">
                    {inspectedSlot.slot.adminBooking.user?.name || "Player"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Phone:</span>
                  <span className="font-mono text-emerald-400">
                    {inspectedSlot.slot.adminBooking.user?.phone || "—"}
                  </span>
                </div>
                {inspectedSlot.slot.adminBooking.teamName && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Team Name:</span>
                    <span className="text-white">
                      {inspectedSlot.slot.adminBooking.teamName}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-zinc-400">Payment:</span>
                  <span className="font-mono text-white">
                    ৳{inspectedSlot.slot.adminBooking.advancePaidBdt} / ৳
                    {inspectedSlot.slot.adminBooking.totalPriceBdt} (
                    {inspectedSlot.slot.adminBooking.paymentStatus})
                  </span>
                </div>
                {inspectedSlot.slot.adminBooking.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">
                      {inspectedSlot.slot.adminBooking.paymentMethod} TrxID:
                    </span>
                    <span className="font-mono font-bold text-emerald-300">
                      {inspectedSlot.slot.adminBooking.transactionId}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2.5">
                {inspectedSlot.slot.adminBooking.paymentStatus === "PENDING_VERIFY" && (
                  <button
                    disabled={adminActionLoading}
                    onClick={() =>
                      adminSlotAction({
                        action: "VERIFY_PAYMENT",
                        bookingId: inspectedSlot.slot.adminBooking?.id,
                      })
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold text-black hover:brightness-110"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Verify TrxID
                  </button>
                )}

                {inspectedSlot.slot.adminBooking.paymentStatus !== "PAID" && (
                  <button
                    disabled={adminActionLoading}
                    onClick={() =>
                      adminSlotAction({
                        action: "MARK_PAID",
                        bookingId: inspectedSlot.slot.adminBooking?.id,
                      })
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-black hover:bg-lime-400"
                  >
                    <DollarSign className="h-4 w-4" />
                    Mark Full Paid (৳{inspectedSlot.slot.adminBooking.totalPriceBdt})
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/match/${inspectedSlot.slot.adminBooking.bookingCode}`}
                    className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    View Gate Pass
                  </Link>
                  <button
                    disabled={adminActionLoading}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Cancel ${inspectedSlot.slot.adminBooking?.bookingCode} and re-open this slot?`
                        )
                      ) {
                        adminSlotAction({
                          action: "CANCEL_BOOKING",
                          bookingId: inspectedSlot.slot.adminBooking?.id,
                        });
                      }
                    }}
                    className="flex items-center justify-center gap-1 rounded-xl border border-red-500/40 bg-red-500/15 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500 hover:text-white"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Slot
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Confirmed Modal */}
      <AnimatePresence>
        {confirmed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="glass-card w-full max-w-md rounded-3xl p-6 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="font-display mt-3 text-2xl font-black text-white">
                Pitch Locked!
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                {confirmed.field.name} ({confirmed.field.format}) • {confirmed.date} •{" "}
                {formatHourLabel(confirmed.hour)}
              </p>

              <div className="mx-auto mt-5 inline-block rounded-2xl bg-white p-3">
                <QRCodeSVG value={`TURFX:${confirmed.bookingCode}`} size={132} />
              </div>

              <div className="mt-3 font-mono text-lg font-bold tracking-widest text-lime-400">
                {confirmed.bookingCode}
              </div>
              <p className="text-xs text-zinc-400">
                Paid ৳{confirmed.advancePaidBdt} via {confirmed.paymentMethod} • Total ৳
                {confirmed.totalPriceBdt}
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/match/${confirmed.bookingCode}`;
                    navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied
                    ? "Squad Split-Bill Link Copied!"
                    : "Copy Squad Invite & Split-Bill Link"}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/match/${confirmed.bookingCode}`}
                    className="flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    Open Match Page <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmed(null)}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-2.5 text-xs font-extrabold text-black"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <BookPageInner />
    </Suspense>
  );
}
