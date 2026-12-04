import Link from "next/link";
import { MapPin, Clock, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#050806]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-400 font-display text-lg font-black text-black">
              TX
            </div>
            <span className="font-display text-xl font-bold text-white">
              TurfX <span className="text-emerald-400">Arena</span>
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
            Sylhet&apos;s premier climate-ready indoor turf complex featuring two independent
            FIFA-grade pitches — <strong className="text-zinc-200">Arena Alpha (5v5)</strong>{" "}
            and <strong className="text-zinc-200">Arena Beta (7v7)</strong> — with live
            bKash/Nagad/Card slot locking, QR entry passes, and squad split-bill links.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-400" />
              Aided School Road, Zindabazar, Sylhet
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-emerald-400" />
              Open Daily: 6:00 AM – 12:00 AM
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="h-4 w-4 text-emerald-400" />
              +880 1700-000001
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Explore
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            <li>
              <Link href="/fields" className="transition hover:text-emerald-400">
                Field 1 (5v5) &amp; Field 2 (7v7)
              </Link>
            </li>
            <li>
              <Link href="/book" className="transition hover:text-emerald-400">
                Live Dual-Pitch Booking
              </Link>
            </li>
            <li>
              <Link href="/tournaments" className="transition hover:text-emerald-400">
                Tournaments &amp; Leagues
              </Link>
            </li>
            <li>
              <Link href="/my-bookings" className="transition hover:text-emerald-400">
                My QR Entry Passes
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-emerald-400">
                Contact &amp; Location
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Arena Standards
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              FIFA Quality Pro 50/55mm Turf
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              100% Rain-Proof Indoor Roof
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-lime-400" />
              bKash / Nagad 30% Advance Lock
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5 py-5 text-center text-xs text-zinc-500">
        © 2026 TurfX Arena Bangladesh. Built for the beautiful game.
      </div>
    </footer>
  );
}
