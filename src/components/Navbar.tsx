"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, CalendarCheck, Shield, LogOut, User } from "lucide-react";
import { useAuth } from "./AuthContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/fields", label: "Pitches" },
  { href: "/book", label: "Book Slot" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, openAuthModal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="glass-card mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-400 font-display text-lg font-black text-black shadow-lg shadow-emerald-500/25">
            TX
          </div>
          <div className="whitespace-nowrap">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              TurfX <span className="text-emerald-400">Arena</span>
            </span>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" />
              Sylhet • Own The Night
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl border border-emerald-500/30 bg-emerald-500/15"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
          {user && user.role === "PLAYER" && (
            <Link
              href="/my-bookings"
              className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                pathname === "/my-bookings"
                  ? "border border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                  : "text-emerald-400/90 hover:text-emerald-300"
              }`}
            >
              Player Dashboard
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                pathname === "/admin"
                  ? "bg-lime-400/20 text-lime-300"
                  : "text-lime-400/90 hover:text-lime-300"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/my-bookings"}
                className={`flex items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs transition ${
                  user.role === "ADMIN"
                    ? "border-lime-400/40 bg-lime-400/15 text-lime-200 hover:bg-lime-400/25"
                    : "border-emerald-500/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                }`}
              >
                {user.role === "ADMIN" ? (
                  <Shield className="h-3.5 w-3.5 shrink-0 text-lime-400" />
                ) : (
                  <User className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                )}
                <span className="font-semibold text-white">{user.name.split(" ")[0]}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                    user.role === "ADMIN"
                      ? "bg-lime-400 text-black"
                      : "bg-emerald-400/25 text-emerald-300"
                  }`}
                >
                  {user.role}
                </span>
              </Link>
              <button
                onClick={logout}
                title="Sign Out"
                className="rounded-xl border border-white/10 p-2 text-zinc-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal("login")}
              className="whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
            >
              Sign In
            </button>
          )}

          <Link
            href="/book"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-4 py-2 text-sm font-bold text-black shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
          >
            <CalendarCheck className="h-4 w-4 shrink-0" />
            Book Now
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-white/10 p-2 text-zinc-300 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card mx-auto mt-2 max-w-7xl rounded-2xl p-4 lg:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                    pathname === link.href
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-zinc-300 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user?.role === "PLAYER" && (
                <Link
                  href="/my-bookings"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-white/5"
                >
                  Player Dashboard
                </Link>
              )}
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-lime-300 hover:bg-white/5"
                >
                  Admin Dashboard
                </Link>
              )}
              <div className="mt-2 flex gap-2 border-t border-white/10 pt-3">
                {user ? (
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm font-medium text-red-300"
                  >
                    Sign Out ({user.name.split(" ")[0]})
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal("login");
                    }}
                    className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white"
                  >
                    Sign In
                  </button>
                )}
                <Link
                  href="/book"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-2.5 text-center text-sm font-bold text-black"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
