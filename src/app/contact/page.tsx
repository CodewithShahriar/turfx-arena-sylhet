"use client";

import { useState } from "react";
import {
  MapPin,
  Phone,
  Clock,
  Mail,
  Send,
  CheckCircle2,
  Navigation,
  Wallet,
} from "lucide-react";
import { FadeReveal } from "@/components/Reveal";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Corporate / Group Booking");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
    setName("");
    setPhone("");
    setMessage("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
          <MapPin className="h-3.5 w-3.5" />
          Visit TurfX Arena Sylhet
        </span>
        <h1 className="font-display mt-4 text-4xl font-black text-white sm:text-5xl">
          Contact &amp; Arena Location
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Located in the heart of Sylhet at{" "}
          <strong className="text-white">Aided School Road, Zindabazar</strong>. Reach out
          for bulk corporate bookings, academy training hours, or tournament inquiries.
        </p>
      </FadeReveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Arena Details + Map */}
        <div className="space-y-6 lg:col-span-6">
          <FadeReveal>
            <div className="glass-card grid gap-4 rounded-3xl p-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <MapPin className="h-5 w-5 text-emerald-400" />
                <div className="mt-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Arena Address
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  Aided School Road, Zindabazar, Sylhet 3100
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <Clock className="h-5 w-5 text-lime-400" />
                <div className="mt-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Opening Hours
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  Daily: 6:00 AM – 12:00 AM
                </div>
                <div className="text-xs text-zinc-400">Both 5v5 &amp; 7v7 Pitches</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <Phone className="h-5 w-5 text-emerald-400" />
                <div className="mt-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Hotline &amp; WhatsApp
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  +880 1700-000001
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <Wallet className="h-5 w-5 text-lime-400" />
                <div className="mt-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  bKash / Nagad Merchant
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-emerald-300">
                  01700-000001
                </div>
              </div>
            </div>
          </FadeReveal>

          <FadeReveal delay={0.1}>
            <div className="glass-card overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0b1711]">
                <iframe
                  title="TurfX Arena Zindabazar Sylhet Map"
                  src="https://www.google.com/maps?q=Aided+School+Road,+Zindabazar,+Sylhet&output=embed"
                  className="h-full w-full border-0 grayscale-[20%] contrast-110"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between px-3 pb-1 pt-3">
                <span className="text-xs text-zinc-400">
                  Aided School Road, Zindabazar, Sylhet
                </span>
                <a
                  href="https://maps.google.com/?q=Aided+School+Road,+Zindabazar,+Sylhet"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-lime-300"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Get Directions
                </a>
              </div>
            </div>
          </FadeReveal>
        </div>

        {/* Right: Direct Inquiry Form */}
        <FadeReveal delay={0.15} className="lg:col-span-6">
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <Mail className="h-4 w-4" />
              Direct Message
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold text-white">
              Send Us an Inquiry
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Need custom tournament slots, monthly academy packages, or corporate match
              hosting? Drop a message below.
            </p>

            {sent && (
              <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Thank you! Our Zindabazar arena manager will call you back shortly.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-400">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rafi Ahmed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-400">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-400">Inquiry Type</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option>Corporate / Group Booking</option>
                  <option>Monthly Academy Training</option>
                  <option>Tournament Hosting</option>
                  <option>Payment / Refund Support</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-400">Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell us your preferred pitch (5v5 or 7v7), date, and requirements..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-3.5 text-sm font-extrabold text-black transition hover:brightness-110"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          </div>
        </FadeReveal>
      </div>
    </div>
  );
}
