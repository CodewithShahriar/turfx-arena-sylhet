"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Copy,
  Check,
  Smartphone,
  Clock,
  CreditCard,
} from "lucide-react";
import { formatHourLabel } from "@/lib/constants";

interface PaymentBooking {
  bookingCode: string;
  date: string;
  hour: number;
  totalPriceBdt: number;
  advancePaidBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  field: { name: string; format: string };
}

const MERCHANT_NUMBER = "01700000001";

function detectCardBrand(num: string): "VISA" | "MASTERCARD" | "AMEX" | "CARD" {
  const clean = num.replace(/\D/g, "");
  if (clean.startsWith("4")) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "MASTERCARD";
  if (/^3[47]/.test(clean)) return "AMEX";
  return "CARD";
}

function formatCardNumber(val: string) {
  const digits = val.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatExpiry(val: string) {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function MerchantPayInner() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = params.code;

  const [booking, setBooking] = useState<PaymentBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"CHECKOUT" | "MANUAL">("CHECKOUT");

  // Wallet checkout states (bKash / Nagad)
  const [step, setStep] = useState<"WALLET" | "OTP" | "PIN" | "DONE">("WALLET");
  const [wallet, setWallet] = useState("017");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);

  // Card 3D-Secure states
  const [cardStep, setCardStep] = useState<"FORM" | "3DS" | "DONE">("FORM");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardOtp, setCardOtp] = useState("");
  const [generatedCardOtp, setGeneratedCardOtp] = useState("");

  // Manual Merchant TrxID states
  const [manualSender, setManualSender] = useState("017");
  const [manualTrxId, setManualTrxId] = useState("");
  const [copiedNum, setCopiedNum] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [trxId, setTrxId] = useState("");
  const [error, setError] = useState("");

  const loadBooking = useCallback(async () => {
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
    loadBooking();
  }, [loadBooking]);

  useEffect(() => {
    if (step === "DONE" || cardStep === "DONE") return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, cardStep]);

  const gateway = (
    searchParams.get("gateway") ||
    booking?.paymentMethod ||
    "BKASH"
  ).toUpperCase();
  const isBkash = gateway === "BKASH";
  const isCard = gateway === "CARD";
  const cardBrand = detectCardBrand(cardNumber);

  function handleSendOtp() {
    if (wallet.length < 11) {
      setError("Enter a valid 11-digit BD number (01XXXXXXXXX).");
      return;
    }
    setError("");
    const code6 = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code6);
    setStep("OTP");
  }

  function handleVerifyOtp() {
    if (otp.trim() !== generatedOtp) {
      setError(`OTP does not match. Check the SMS banner (${generatedOtp}).`);
      return;
    }
    setError("");
    setStep("PIN");
  }

  async function handleCompletePayment() {
    if (pin.length < 4) {
      setError("Enter your 4 or 5 digit PIN.");
      return;
    }
    setProcessing(true);
    setError("");
    try {
      const res = await fetch("/api/payments/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingCode: code,
          action: "CONFIRM",
          walletNumber: wallet,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment failed");
        return;
      }
      setTrxId(data.trxID);
      setStep("DONE");
    } finally {
      setProcessing(false);
    }
  }

  function handleCardProceed(e: React.FormEvent) {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 15) {
      setError("Enter a valid 15 or 16-digit card number.");
      return;
    }
    if (!cardHolder.trim()) {
      setError("Enter the cardholder name.");
      return;
    }
    if (cardExpiry.length < 5 || cardCvv.length < 3) {
      setError("Enter valid expiry (MM/YY) and CVV.");
      return;
    }
    setError("");
    const code6 = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCardOtp(code6);
    setCardStep("3DS");
  }

  async function handleCard3dsVerify(e: React.FormEvent) {
    e.preventDefault();
    if (cardOtp.trim() !== generatedCardOtp) {
      setError(`3D-Secure OTP does not match (${generatedCardOtp}).`);
      return;
    }
    setProcessing(true);
    setError("");
    try {
      const last4 = cardNumber.replace(/\D/g, "").slice(-4);
      const res = await fetch("/api/payments/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingCode: code,
          action: "CONFIRM",
          walletNumber: `${cardBrand}-••••${last4}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Card authorization failed");
        return;
      }
      setTrxId(data.trxID);
      setCardStep("DONE");
    } finally {
      setProcessing(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (manualSender.length < 11 || manualTrxId.trim().length < 5) {
      setError("Enter valid sender number and TrxID (min 5 chars).");
      return;
    }
    setProcessing(true);
    setError("");
    try {
      const res = await fetch("/api/payments/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingCode: code,
          action: "CONFIRM",
          walletNumber: manualSender,
          manualTrxId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed");
        return;
      }
      setTrxId(data.trxID);
      setStep("DONE");
    } finally {
      setProcessing(false);
    }
  }

  async function handleCancel() {
    setProcessing(true);
    await fetch("/api/payments/callback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingCode: code, action: "CANCEL" }),
    });
    router.push("/book");
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-white">Invoice Not Found</h1>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-md px-4 pb-20 pt-6">
      <div
        className={`overflow-hidden rounded-3xl border bg-white text-zinc-900 shadow-2xl ${
          isCard
            ? "border-indigo-500/40"
            : isBkash
            ? "border-[#E2136E]/40"
            : "border-[#EC1C24]/40"
        }`}
      >
        {/* Official Brand Header */}
        <div
          className={`px-6 py-5 text-white ${
            isCard
              ? "bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#312E81]"
              : isBkash
              ? "bg-gradient-to-r from-[#E2136E] to-[#b80d58]"
              : "bg-gradient-to-r from-[#EC1C24] to-[#F7941D]"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-90">
                <span className="h-2 w-2 rounded-full bg-white" />
                {isCard
                  ? "SSLCommerz • 3D-Secure Card"
                  : isBkash
                  ? "bKash Merchant Payment"
                  : "Nagad Merchant Payment"}
              </div>
              <div className="font-display mt-0.5 text-xl font-black">
                TurfX Arena Sylhet
              </div>
              <div className="font-mono text-[11px] opacity-85">
                {isCard ? "VISA • Mastercard • AMEX" : `Merchant: ${MERCHANT_NUMBER}`}
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 px-3.5 py-2 text-right backdrop-blur-sm">
              <div className="text-[10px] uppercase opacity-85">Amount</div>
              <div className="font-mono text-xl font-extrabold">
                ৳{booking.advancePaidBdt}
              </div>
            </div>
          </div>
        </div>

        {/* Invoice & Timer Strip */}
        <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-6 py-3 text-xs text-zinc-600">
          <div>
            Inv: <strong className="font-mono text-zinc-900">{booking.bookingCode}</strong>{" "}
            • {booking.field.format} ({formatHourLabel(booking.hour).split(" – ")[0]})
          </div>
          <div className="flex items-center gap-1 font-mono font-bold text-zinc-800">
            <Clock className="h-3.5 w-3.5 text-zinc-500" />
            {mins}:{secs}
          </div>
        </div>

        {/* Mode Switcher for bKash/Nagad */}
        {!isCard && step !== "DONE" && (
          <div className="grid grid-cols-2 gap-1 bg-zinc-100 p-1.5">
            <button
              type="button"
              onClick={() => {
                setTab("CHECKOUT");
                setError("");
              }}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                tab === "CHECKOUT"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Instant Checkout
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("MANUAL");
                setError("");
              }}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                tab === "MANUAL"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Pay via App (TrxID)
            </button>
          </div>
        )}

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
              {error}
            </div>
          )}

          {isCard ? (
            /* CARD 3D-SECURE CHECKOUT */
            cardStep === "DONE" ? (
              <div className="space-y-4 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="font-display text-xl font-black text-zinc-900">
                  Card Payment Authorized!
                </h2>
                <p className="text-xs text-zinc-600">
                  Your {cardBrand} transaction is confirmed and your pitch slot is locked.
                </p>
                <div className="rounded-xl bg-zinc-100 p-3 font-mono text-xs text-zinc-700">
                  TrxID: <strong className="text-zinc-900">{trxId}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => router.push(`/match/${booking.bookingCode}`)}
                  className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-700"
                >
                  Open QR Gate Pass &amp; Split-Bill
                </button>
              </div>
            ) : cardStep === "FORM" ? (
              <form onSubmit={handleCardProceed} className="space-y-4">
                {/* Live Virtual Bank Card Preview */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-5 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <CreditCard className="h-6 w-6 text-indigo-300" />
                    <span className="font-mono text-xs font-black tracking-widest text-amber-300">
                      {cardBrand}
                    </span>
                  </div>
                  <div className="mt-5 font-mono text-lg font-bold tracking-widest">
                    {cardNumber || "•••• •••• •••• ••••"}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-300">
                    <span>{cardHolder || "CARDHOLDER NAME"}</span>
                    <span className="font-mono">{cardExpiry || "MM/YY"}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700">Card Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="4532 •••• •••• 1234"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 font-mono text-sm font-bold text-zinc-900 outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700">Cardholder Name</label>
                  <input
                    type="text"
                    placeholder="RAFI AHMED"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm font-semibold uppercase text-zinc-900 outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-700">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 font-mono text-sm font-bold text-zinc-900 outline-none focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-700">CVV / CVC</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 font-mono text-sm font-bold text-zinc-900 outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white transition hover:bg-indigo-700"
                >
                  Pay ৳{booking.advancePaidBdt} via {cardBrand}
                </button>
              </form>
            ) : (
              /* 3D-SECURE OTP STEP */
              <form onSubmit={handleCard3dsVerify} className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <strong>3D-Secure Bank OTP:</strong> Enter verification code{" "}
                    <span className="font-mono font-black underline">{generatedCardOtp}</span>{" "}
                    to authorize ৳{booking.advancePaidBdt} to TurfX Arena Sylhet.
                  </div>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit 3DS OTP"
                  value={cardOtp}
                  onChange={(e) => setCardOtp(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-center font-mono text-base font-bold tracking-widest text-zinc-900 outline-none focus:border-indigo-600"
                />
                <button
                  type="submit"
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                  Authorize &amp; Lock Slot
                </button>
              </form>
            )
          ) : step === "DONE" ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="font-display text-xl font-black text-zinc-900">
                {tab === "MANUAL" ? "TrxID Submitted!" : "Payment Confirmed!"}
              </h2>
              <p className="text-xs text-zinc-600">
                {tab === "MANUAL"
                  ? "Your slot is locked and TrxID is queued for manager verification."
                  : "Your pitch slot is locked and ready for kick-off."}
              </p>
              <div className="rounded-xl bg-zinc-100 p-3 font-mono text-xs text-zinc-700">
                TrxID: <strong className="text-zinc-900">{trxId}</strong>
              </div>
              <button
                type="button"
                onClick={() => router.push(`/match/${booking.bookingCode}`)}
                className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-700"
              >
                Open QR Gate Pass &amp; Split-Bill
              </button>
            </div>
          ) : tab === "CHECKOUT" ? (
            <>
              {step === "WALLET" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700">
                      Your {isBkash ? "bKash" : "Nagad"} Wallet Number
                    </label>
                    <input
                      type="tel"
                      maxLength={11}
                      placeholder="017XXXXXXXX"
                      value={wallet}
                      onChange={(e) => setWallet(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3 font-mono text-sm font-bold text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className={`w-full rounded-xl py-3.5 text-sm font-extrabold text-white transition ${
                      isBkash
                        ? "bg-[#E2136E] hover:bg-[#c40f5e]"
                        : "bg-[#EC1C24] hover:bg-[#d1151c]"
                    }`}
                  >
                    Send Verification Code
                  </button>
                </div>
              )}

              {step === "OTP" && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <strong>Sandbox SMS to {wallet}:</strong> Your {isBkash ? "bKash" : "Nagad"}{" "}
                      verification code is{" "}
                      <span className="font-mono font-black underline">{generatedOtp}</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-center font-mono text-base font-bold tracking-widest text-zinc-900 outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className={`w-full rounded-xl py-3.5 text-sm font-extrabold text-white transition ${
                      isBkash ? "bg-[#E2136E]" : "bg-[#EC1C24]"
                    }`}
                  >
                    Verify OTP
                  </button>
                </div>
              )}

              {step === "PIN" && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-600">
                    Enter your {isBkash ? "bKash" : "Nagad"} PIN to pay{" "}
                    <strong>৳{booking.advancePaidBdt}</strong> to{" "}
                    <strong>TurfX Arena Sylhet</strong>.
                  </p>
                  <input
                    type="password"
                    maxLength={5}
                    placeholder="Enter PIN (e.g. 12345)"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-center font-mono text-base font-bold tracking-widest text-zinc-900 outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleCompletePayment}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-white transition disabled:opacity-50 ${
                      isBkash ? "bg-[#E2136E]" : "bg-[#EC1C24]"
                    }`}
                  >
                    {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm Payment (৳{booking.advancePaidBdt})
                  </button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-700">
                <div className="font-bold text-zinc-900">
                  1. Open your {isBkash ? "bKash" : "Nagad"} App → Make Payment
                </div>
                <div className="mt-2 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2">
                  <span className="font-mono text-sm font-black text-zinc-900">
                    {MERCHANT_NUMBER}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(MERCHANT_NUMBER);
                      setCopiedNum(true);
                      setTimeout(() => setCopiedNum(false), 1800);
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-emerald-700"
                  >
                    {copiedNum ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedNum ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="mt-2">
                  2. Pay <strong>৳{booking.advancePaidBdt}</strong> with Reference{" "}
                  <strong className="font-mono">{booking.bookingCode}</strong>, then enter TrxID below:
                </div>
              </div>

              <input
                type="tel"
                maxLength={11}
                required
                placeholder="Your Sender Number (017XXXXXXXX)"
                value={manualSender}
                onChange={(e) => setManualSender(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 font-mono text-sm text-zinc-900 outline-none focus:border-zinc-900"
              />
              <input
                type="text"
                required
                placeholder="Enter TrxID (e.g. BGH7X92K1M)"
                value={manualTrxId}
                onChange={(e) => setManualTrxId(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 font-mono text-sm font-bold uppercase text-zinc-900 outline-none focus:border-zinc-900"
              />

              <button
                type="submit"
                disabled={processing}
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-white transition disabled:opacity-50 ${
                  isBkash ? "bg-[#E2136E]" : "bg-[#EC1C24]"
                }`}
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit TrxID &amp; Lock Slot
              </button>
            </form>
          )}

          {step !== "DONE" && cardStep !== "DONE" && (
            <button
              type="button"
              disabled={processing}
              onClick={handleCancel}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 py-2.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Cancel &amp; Release Slot
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 border-t border-zinc-200 bg-zinc-50 py-3 text-[11px] text-zinc-500">
          <Lock className="h-3 w-3" />
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Secured {isCard ? "SSLCommerz 3D-Secure" : isBkash ? "bKash" : "Nagad"} Gateway
        </div>
      </div>
    </div>
  );
}

export default function MerchantPayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <MerchantPayInner />
    </Suspense>
  );
}
