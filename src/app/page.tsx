"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import CountdownTimer from "@/components/CountdownTimer";
import {
  Terminal,
  Shield,
  Zap,
  Trophy,
  ArrowRight,
  Flame,
  Lock,
  Globe,
  Radio,
  Users,
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

interface ScoreboardTeam {
  firstBloods?: number;
  points: number;
}

interface ScoreboardResponse {
  challengeCount?: number;
  scoreboard: ScoreboardTeam[];
}

type CompetitionStatus = "upcoming" | "live" | "paused" | "ended";

export default function Home() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [eventStatus, setEventStatus] = useState<CompetitionStatus>("upcoming");
  const [stats, setStats] = useState({
    challenges: 11,
    teams: 0,
    firstBloods: 0,
    topScore: 0,
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setIsAuthenticated(Boolean(data?.authenticated)))
      .catch(() => setIsAuthenticated(false));

    fetch("/api/announcements")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.announcements) setAnnouncements(data.announcements);
      })
      .catch(() => {});

    fetch("/api/scoreboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ScoreboardResponse | null) => {
        if (data?.scoreboard) {
          const list = data.scoreboard;
          const totalFirstBloods = list.reduce(
            (acc: number, team: ScoreboardTeam) => acc + (team.firstBloods || 0),
            0
          );
          const highestScore = list.length > 0 ? list[0].points : 0;
          setStats((prev) => ({
            ...prev,
            challenges: data.challengeCount ?? prev.challenges,
            teams: list.length,
            firstBloods: totalFirstBloods,
            topScore: highestScore,
          }));
        }
      })
      .catch(() => {});

    const syncEventStatus = () => {
      fetch("/api/event/timer")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.isEnded) {
            setEventStatus("ended");
          } else if (!data?.eventStarted) {
            setEventStatus("upcoming");
          } else if (data?.isPaused) {
            setEventStatus("paused");
          } else {
            setEventStatus("live");
          }
        })
        .catch(() => {});
    };
    syncEventStatus();
    const eventStatusInterval = setInterval(syncEventStatus, 10000);
    return () => clearInterval(eventStatusInterval);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                  Competition overview
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  College 24-hour CTF
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                  Track the event, explore challenge categories, and follow the latest competition updates.
                </p>
              </div>
              <div className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                eventStatus === "ended"
                  ? "border-slate-700 bg-slate-900 text-slate-300"
                  : "border-amber-300/20 bg-amber-300/[0.07] text-amber-200"
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${
                  eventStatus === "live"
                    ? "animate-pulse bg-amber-300"
                    : eventStatus === "paused"
                      ? "bg-amber-300"
                      : "bg-slate-500"
                }`} />
                {eventStatus === "ended"
                  ? "Event ended"
                  : eventStatus === "paused"
                    ? "Event paused"
                    : eventStatus === "live"
                      ? "Event live"
                      : "Upcoming"}
              </div>
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
              <article className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7">
                <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-300/[0.045] blur-3xl" />
                <div className="relative">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl border border-amber-200/15 bg-amber-200/[0.06] p-2.5 text-amber-200">
                      <Shield className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Event control
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-white">Your competition hub</h2>
                    </div>
                  </div>
                  <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
                    Solve multi-level challenges, earn First Blood bonuses, and climb the leaderboard with your team.
                  </p>

                  <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                        Event countdown
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {eventStatus === "ended"
                          ? "The competition has concluded"
                          : eventStatus === "upcoming"
                            ? "The competition has not started yet"
                            : eventStatus === "paused"
                              ? "The competition countdown is paused"
                              : "Time remaining in the competition"}
                      </p>
                    </div>
                    <CountdownTimer />
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Link
                      href={isAuthenticated ? "/arena" : "/login?next=/arena"}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-amber-300 px-5 text-sm font-semibold text-slate-950 transition hover:bg-amber-200"
                    >
                      {isAuthenticated ? "Enter the arena" : "Log in to the arena"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/register"
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-5 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                    >
                      Register your team
                    </Link>
                  </div>
                </div>
              </article>

              <aside className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Quick access
                </p>
                <h2 className="mt-1 text-base font-semibold text-white">Where would you like to go?</h2>
                <div className="mt-4 space-y-2">
                  <Link
                    href="/scoreboard"
                    className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 transition hover:border-amber-300/25 hover:bg-slate-950"
                  >
                    <span className="flex items-center gap-3">
                      <Trophy className="h-4 w-4 text-amber-300" />
                      <span>
                        <span className="block text-sm font-medium text-slate-100">Leaderboard</span>
                        <span className="mt-0.5 block text-xs text-slate-500">See team rankings</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-amber-200" />
                  </Link>
                  <Link
                    href="/rules"
                    className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 transition hover:border-amber-300/25 hover:bg-slate-950"
                  >
                    <span className="flex items-center gap-3">
                      <Lock className="h-4 w-4 text-slate-400" />
                      <span>
                        <span className="block text-sm font-medium text-slate-100">Rules & FAQ</span>
                        <span className="mt-0.5 block text-xs text-slate-500">Review event guidelines</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-amber-200" />
                  </Link>
                  <Link
                    href="/announcements"
                    className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 transition hover:border-amber-300/25 hover:bg-slate-950"
                  >
                    <span className="flex items-center gap-3">
                      <Radio className="h-4 w-4 text-slate-400" />
                      <span>
                        <span className="block text-sm font-medium text-slate-100">Announcements</span>
                        <span className="mt-0.5 block text-xs text-slate-500">Read event updates</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-amber-200" />
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">At a glance</p>
              <h2 className="mt-1 text-lg font-semibold text-white">Competition metrics</h2>
            </div>
            <span className="text-xs text-slate-500">Updated from the live scoreboard</span>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Challenges", value: stats.challenges, icon: Terminal },
              { label: "Active teams", value: stats.teams, icon: Users },
              { label: "First bloods", value: stats.firstBloods, icon: Flame },
              { label: "Top score", value: stats.topScore, icon: Trophy },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div key={metric.label} className="rounded-xl border border-slate-800 bg-slate-900/55 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-400">{metric.label}</span>
                    <Icon className="h-4 w-4 text-amber-300/80" />
                  </div>
                  <div className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {metric.value}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)] lg:px-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Challenge directory</p>
                <h2 className="mt-1 text-lg font-semibold text-white">Competition tracks</h2>
              </div>
              <Terminal className="h-5 w-5 text-amber-300" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "Web Exploitation",
                  description: "SQL injection, session security, cookie analysis, and API challenges.",
                  icon: Globe,
                },
                {
                  title: "Cryptography",
                  description: "Classic ciphers, encoding, XOR puzzles, and modern key analysis.",
                  icon: Lock,
                },
                {
                  title: "Digital Forensics",
                  description: "Steganography, file recovery, memory dumps, and PCAP analysis.",
                  icon: Shield,
                },
                {
                  title: "Reverse Engineering",
                  description: "Binary analysis, decompilation, and debugging challenges.",
                  icon: Zap,
                },
              ].map((track) => {
                const Icon = track.icon;
                return (
                  <article key={track.title} className="rounded-xl border border-slate-800 bg-slate-950/45 p-4 transition hover:border-amber-300/20">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-amber-300/80" />
                      <h3 className="text-sm font-medium text-slate-100">{track.title}</h3>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{track.description}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/45 p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Live updates</p>
                <h2 className="mt-1 text-lg font-semibold text-white">Command broadcasts</h2>
              </div>
              <Radio className="h-5 w-5 text-amber-300/80" />
            </div>
            <div className="space-y-3">
              {announcements.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/45 p-4 text-sm text-slate-500">
                  No active broadcasts. All systems nominal.
                </div>
              ) : (
                announcements.map((announcement) => (
                  <article
                    key={announcement.id}
                    className={`rounded-xl border p-4 ${
                      announcement.isPinned
                        ? "border-amber-300/20 bg-amber-300/[0.04]"
                        : "border-slate-800 bg-slate-950/45"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-medium text-white">{announcement.title}</h3>
                      {announcement.isPinned && (
                        <span className="shrink-0 rounded-full border border-amber-300/20 bg-amber-300/[0.06] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-200">
                          Pinned
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{announcement.content}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/50 px-4 py-5 text-center text-xs text-slate-500">
        <div>CYBER-STRIKE 2026 // College Capture The Flag Platform</div>
        <div className="mt-1 text-slate-600">Built with Next.js, Prisma & TypeScript</div>
      </footer>
    </div>
  );
}
