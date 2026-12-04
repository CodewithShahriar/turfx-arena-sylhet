"use client";

import { useEffect, useState } from "react";
import {
  Trophy,
  Calendar,
  Users,
  CheckCircle2,
  Loader2,
  Shield,
  XCircle,
  Trash2,
} from "lucide-react";
import { FadeReveal, TiltCard } from "@/components/Reveal";
import { useAuth } from "@/components/AuthContext";

interface Registration {
  id: string;
  teamName: string;
  captainName: string;
  phone: string;
  format: string;
  tournamentName: string;
  status: string;
}

const TOURNAMENTS = [
  {
    name: "Sylhet Floodlight 5v5 Cup",
    format: "5v5",
    field: "Field 1 • Arena Alpha",
    prize: "৳50,000 + Trophy",
    entry: "৳4,500 / team",
    date: "Next Friday Night • 7:00 PM",
  },
  {
    name: "Corporate Champions 7v7 League",
    format: "7v7",
    field: "Field 2 • Arena Beta",
    prize: "৳1,00,000 + Kits",
    entry: "৳8,500 / team",
    date: "Weekend Series • 6:00 PM",
  },
];

export default function TournamentsPage() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [teamName, setTeamName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [phone, setPhone] = useState("");
  const [format, setFormat] = useState<"5v5" | "7v7">("5v5");
  const [tournamentName, setTournamentName] = useState(TOURNAMENTS[0].name);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  async function loadRegs() {
    const res = await fetch("/api/tournaments");
    const data = await res.json();
    setRegistrations(data.registrations || []);
  }

  useEffect(() => {
    loadRegs();
  }, []);

  async function adminTournamentAction(
    action: "APPROVE_TOURNAMENT" | "REJECT_TOURNAMENT" | "DELETE_TOURNAMENT",
    id: string
  ) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id }),
    });
    loadRegs();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSuccess("");
    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName, captainName, phone, format, tournamentName }),
      });
      if (res.ok) {
        setSuccess("Team registered! Our tournament coordinator will call you shortly.");
        setTeamName("");
        setCaptainName("");
        setPhone("");
        loadRegs();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <FadeReveal>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-lime-300">
          <Trophy className="h-3.5 w-3.5" />
          Competitive Events
        </span>
        <h1 className="font-display mt-4 text-4xl font-black text-white sm:text-5xl">
          Tournaments &amp; Corporate Leagues
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          Compete under the floodlights at TurfX Arena. Register your squad for upcoming 5v5
          knockouts on Field 1 or 7v7 corporate leagues on Field 2.
        </p>
      </FadeReveal>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {TOURNAMENTS.map((t, i) => (
          <FadeReveal key={t.name} delay={i * 0.1}>
            <TiltCard className="glass-card rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black">
                  {t.format}
                </span>
                <span className="font-mono text-xs text-lime-400">{t.field}</span>
              </div>
              <h2 className="font-display mt-4 text-2xl font-bold text-white">{t.name}</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                  <div className="text-zinc-400">Prize Pool</div>
                  <div className="mt-1 font-mono text-sm font-bold text-lime-400">
                    {t.prize}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                  <div className="text-zinc-400">Entry Fee</div>
                  <div className="mt-1 font-mono text-sm font-bold text-white">{t.entry}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400">
                <Calendar className="h-4 w-4 text-emerald-400" />
                {t.date}
              </div>
            </TiltCard>
          </FadeReveal>
        ))}
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <FadeReveal className="lg:col-span-6">
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <h3 className="font-display text-2xl font-bold text-white">
              Register Your Squad
            </h3>
            {success && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {success}
              </div>
            )}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="text-xs text-zinc-400">Select Tournament</label>
                <select
                  value={tournamentName}
                  onChange={(e) => {
                    setTournamentName(e.target.value);
                    setFormat(e.target.value.includes("7v7") ? "7v7" : "5v5");
                  }}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                >
                  {TOURNAMENTS.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.format})
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Team Name (e.g. Dhanmondi Blazers)"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                required
                placeholder="Captain Name"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
              />
              <input
                type="tel"
                required
                placeholder="Captain Phone (e.g. 017XXXXXXXX)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
              />

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 py-3.5 text-sm font-extrabold text-black transition hover:brightness-110"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Team Registration
              </button>
            </form>
          </div>
        </FadeReveal>

        <FadeReveal delay={0.1} className="lg:col-span-6">
          <div className="glass-card h-full rounded-3xl p-6 sm:p-8">
            <h3 className="font-display flex items-center gap-2 text-2xl font-bold text-white">
              <Users className="h-5 w-5 text-emerald-400" />
              Registered Teams
            </h3>
            {registrations.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-400">
                Be the first squad to register for this week&apos;s tournament!
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {registrations.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="font-display text-base font-bold text-white">
                        {r.teamName} ({r.format})
                      </div>
                      <div className="text-xs text-zinc-400">
                        {r.tournamentName} • Capt. {r.captainName}
                        {user?.role === "ADMIN" && (
                          <span className="ml-1.5 font-mono text-emerald-400">
                            • {r.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                          r.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : r.status === "REJECTED"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        <Shield className="h-3 w-3" />
                        {r.status}
                      </span>

                      {user?.role === "ADMIN" && (
                        <>
                          {r.status !== "APPROVED" && (
                            <button
                              type="button"
                              onClick={() =>
                                adminTournamentAction("APPROVE_TOURNAMENT", r.id)
                              }
                              className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black"
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== "REJECTED" && (
                            <button
                              type="button"
                              onClick={() =>
                                adminTournamentAction("REJECT_TOURNAMENT", r.id)
                              }
                              className="rounded-lg bg-amber-500/20 p-1.5 text-amber-300 hover:bg-amber-500 hover:text-black"
                              title="Reject"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              adminTournamentAction("DELETE_TOURNAMENT", r.id)
                            }
                            className="rounded-lg bg-red-500/20 p-1.5 text-red-300 hover:bg-red-500 hover:text-white"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeReveal>
      </div>
    </div>
  );
}
