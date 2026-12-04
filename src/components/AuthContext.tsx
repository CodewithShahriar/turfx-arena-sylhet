"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck, User, Loader2 } from "lucide-react";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: "PLAYER" | "ADMIN";
  loyaltyPoints?: number;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  openAuthModal: (defaultMode?: "login" | "register") => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function refreshUser() {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  function openAuthModal(defaultMode: "login" | "register" = "login") {
    setMode(defaultMode);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { identifier, password }
          : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }
      setUser(data.user);
      setModalOpen(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function quickDemoLogin(demoEmail: string, demoPass: string) {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: demoEmail, password: demoPass }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setModalOpen(false);
      } else {
        setError(data.error || "Demo login failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, logout, openAuthModal }}
    >
      {children}

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              className="glass-card relative w-full max-w-md rounded-2xl p-6 shadow-2xl shadow-emerald-950/40"
            >
              <button
                onClick={() => setModalOpen(false)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-400">
                  TurfX Arena Sylhet
                </span>
                <h2 className="font-display mt-3 text-2xl font-bold text-white">
                  {mode === "login" ? "Welcome Back, Player" : "Create Squad Account"}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {mode === "login"
                    ? "Sign in to book Field 1 (5v5) or Field 2 (7v7)."
                    : "Join TurfX Arena to lock slots & split bills."}
                </p>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-black/40 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    mode === "login"
                      ? "bg-emerald-500 text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`rounded-lg py-2 text-sm font-medium transition ${
                    mode === "register"
                      ? "bg-emerald-500 text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Register
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === "register" ? (
                  <>
                    <input
                      type="text"
                      required
                      placeholder="Full Name (e.g. Tanvir Hasan)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="BD Phone (e.g. 01712345678)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                    />
                  </>
                ) : (
                  <input
                    type="text"
                    required
                    placeholder="Email or Phone (e.g. rafi@turfx.bd)"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  />
                )}

                <input
                  type="password"
                  required
                  placeholder="Password (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === "login" ? "Sign In & Play" : "Create Account"}
                </button>
              </form>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2.5 text-center text-xs uppercase tracking-wider text-zinc-500">
                  Instant Demo Access
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("rafi@turfx.bd", "player123")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
                  >
                    <User className="h-3.5 w-3.5 text-emerald-400" />
                    Demo Player
                  </button>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("admin@turfx.bd", "admin123")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-zinc-200 transition hover:border-lime-400/50 hover:bg-lime-400/10"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
                    Demo Admin
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthContext.Provider>
  );
}
