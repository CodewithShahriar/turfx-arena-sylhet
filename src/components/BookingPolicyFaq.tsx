"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, FileText, ShieldCheck, ArrowRight } from "lucide-react";

interface AccordionItem {
  id: string;
  tag: string;
  title: string;
  content: string;
}

const POLICY_ITEMS: AccordionItem[] = [
  {
    id: "terms",
    tag: "POLICY",
    title: "Booking terms",
    content:
      "Each slot is 60 minutes. Please arrive 10 minutes before kick-off with your digital QR Gate Pass at our Zindabazar entrance. Only flat-soled turf boots or sneakers are allowed on FIFA 50mm/55mm turf—metal studs are strictly prohibited.",
  },
  {
    id: "refunds",
    tag: "REFUNDS",
    title: "Refund & Cancellation",
    content:
      "You can cancel or release your slot from 'My Passes' at least 6 hours before kick-off for a full advance refund or instant credit. Cancellations within 6 hours forfeit the 30% advance lock. Matches are 100% rain-proof indoors and never cancelled due to weather.",
  },
];

const FAQ_ITEMS: AccordionItem[] = [
  {
    id: "payments",
    tag: "PAYMENTS",
    title: "What payment methods do you accept?",
    content:
      "We accept bKash Merchant, Nagad Merchant, and Visa / Mastercard / AMEX (3D-Secure) cards. You can lock any slot with a 30% advance payment online and pay the remaining balance at the venue.",
  },
  {
    id: "bookings",
    tag: "BOOKINGS",
    title: "How do I book Field 1 (5v5) or Field 2 (7v7)?",
    content:
      "Select your date from the 30-day calendar above, click any open time slot under Arena Alpha (5v5) or Arena Beta (7v7), add optional gear (Match Ball, Bibs, Referee, GoPro), and confirm via bKash, Nagad, or Card.",
  },
  {
    id: "hours",
    tag: "HOURS & PRICING",
    title: "What are the playing hours & Happy Hour rates?",
    content:
      "TurfX Arena Sylhet (Aided School Road, Zindabazar) is open daily from 6:00 AM to 12:00 AM. Daytime slots between 10:00 AM and 4:00 PM automatically get 20% Happy Hour discount; Prime Night floodlight hours run from 5:00 PM to 11:00 PM.",
  },
];

function AccordionRow({
  item,
  isOpen,
  onToggle,
  icon,
}: {
  item: AccordionItem;
  isOpen: boolean;
  onToggle: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="border-t border-white/10">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.03] sm:px-7 sm:py-5"
      >
        <div className="flex items-center gap-3.5">
          {icon}
          <div>
            <span className="inline-block rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {item.tag}
            </span>
            <div className="font-display mt-1 text-base font-bold text-white sm:text-lg">
              {item.title}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-emerald-400" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-0 text-xs leading-relaxed text-zinc-300 sm:px-7 sm:text-sm">
              {item.content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BookingPolicyFaq() {
  const [openPolicy, setOpenPolicy] = useState<string | null>("terms");
  const [openFaq, setOpenFaq] = useState<string | null>("payments");

  return (
    <div className="mt-16 space-y-8">
      {/* SECTION 1: Booking Policy & Refunds */}
      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="relative grid items-center gap-6 bg-gradient-to-r from-[#071c12] via-[#0b271a] to-[#0e2e1f] p-6 sm:grid-cols-12 sm:p-8">
          <div className="pitch-grid-bg pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative z-10 sm:col-span-8">
            <div className="h-[2px] w-7 bg-lime-400" />
            <div className="mt-2.5 text-[11px] font-bold uppercase tracking-widest text-lime-400">
              BEFORE YOU PAY
            </div>
            <h2 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
              Booking policy &amp; refunds
            </h2>
            <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
              Same clear terms as checkout — review before confirming your pitch slot.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                TERMS
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                REFUNDS
              </span>
            </div>
          </div>

          <div className="relative z-10 hidden justify-end sm:col-span-4 sm:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-400/30 bg-emerald-500/15 shadow-xl shadow-emerald-950/50">
              <ShieldCheck className="h-12 w-12 text-emerald-400" />
            </div>
          </div>
        </div>

        <div>
          {POLICY_ITEMS.map((item) => (
            <AccordionRow
              key={item.id}
              item={item}
              isOpen={openPolicy === item.id}
              onToggle={() =>
                setOpenPolicy((prev) => (prev === item.id ? null : item.id))
              }
              icon={
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    item.id === "terms"
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border-amber-400/30 bg-amber-400/15 text-amber-300"
                  }`}
                >
                  {item.id === "terms" ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                </div>
              }
            />
          ))}
        </div>
      </div>

      {/* SECTION 2: Common Booking Questions */}
      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden p-6 sm:flex-row sm:items-end sm:p-8">
          <Image
            src="/images/angle-lounge.jpg"
            alt="TurfX Arena Support"
            fill
            className="object-cover opacity-25"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07120c]/95 via-[#07120c]/80 to-[#07120c]/60" />

          <div className="relative z-10">
            <div className="text-[11px] font-bold uppercase tracking-widest text-lime-400">
              NEED A HAND?
            </div>
            <h2 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
              Common booking questions
            </h2>
            <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
              Slots, payments, cancellations, and what to expect at TurfX Arena Sylhet.
            </p>
          </div>

          <Link
            href="/contact"
            className="relative z-10 inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-black/50 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-500/20"
          >
            Contact Support
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div>
          {FAQ_ITEMS.map((item) => (
            <AccordionRow
              key={item.id}
              item={item}
              isOpen={openFaq === item.id}
              onToggle={() =>
                setOpenFaq((prev) => (prev === item.id ? null : item.id))
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
