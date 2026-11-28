"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  Aperture,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Shield,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<"participant" | "admin">("participant");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const submittedLogin = String(formData.get("login") || "").trim();
    const submittedPassword = String(formData.get("password") || "");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: submittedLogin, password: submittedPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }

      if (data.user?.role === "ADMIN") {
        router.replace("/admin");
      } else {
        router.replace("/arena");
      }
    } catch {
      setError("An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = loginMode === "admin";

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#fff7df] px-4 py-6 text-white sm:px-8 sm:py-8">
      <a
        href="#login-form"
        className="sr-only z-50 rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/40"
      >
        Skip to sign in
      </a>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-[-7rem] h-80 w-80 rounded-full bg-white/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-20 h-[26rem] w-[26rem] rounded-full bg-[#fbbf24]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(#b7791f_0.7px,transparent_0.7px)] [background-size:22px_22px]"
      />

      <section className="login-card relative w-full max-w-[980px] overflow-hidden rounded-[28px] border border-white/10 bg-[#111617] p-5 shadow-[0_35px_100px_rgba(69,45,5,0.24)] sm:rounded-[34px] sm:p-8 lg:min-h-[620px] lg:p-8">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" translate="no" className="group inline-flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
            <span className="grid h-10 w-10 grid-cols-2 place-content-center gap-1 rounded-xl border border-cyan-200/20 bg-cyan-300/10 p-2 text-cyan-100 transition group-hover:border-cyan-200/50 group-hover:bg-cyan-300/15">
            <span className="h-2 w-2 rounded-[2px] bg-cyan-100" />
            <span className="h-2 w-2 rounded-[2px] bg-cyan-100/70" />
            <span className="h-2 w-2 rounded-[2px] bg-cyan-100/70" />
            <span className="h-2 w-2 rounded-[2px] bg-cyan-100" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.12em] text-white sm:text-base">
                CTFBYHEMZZZ
              </span>
              <span className="mt-0.5 block text-[9px] font-medium tracking-[0.22em] text-slate-500">
                COLLEGIATE CYBER ARENA
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 text-[10px] font-medium tracking-[0.12em] text-slate-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />
            SECURE ACCESS
          </div>
        </header>

        <div className="grid gap-8 pt-8 md:grid-cols-[0.88fr_1.12fr] md:items-stretch md:gap-9 lg:gap-14 lg:pt-9">
          <section className="flex flex-col justify-center py-2 md:px-1 lg:px-3">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-cyan-200/80">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                WELCOME BACK
              </div>
              <h1 className="text-pretty text-[2rem] font-semibold leading-tight tracking-[-0.045em] text-white sm:text-4xl">
                {isAdmin ? "Command Access" : "Your Next Challenge Awaits"}
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
                {isAdmin
                  ? "Sign in with your organizer account to manage the competition."
                  : "Sign in to pick up where your team left off."}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.07] bg-black/25 p-1">
              <button
                type="button"
                aria-pressed={!isAdmin}
                onClick={() => {
                  setLoginMode("participant");
                  setError("");
                }}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
                  !isAdmin
                    ? "bg-amber-200 text-[#241b06] shadow-[0_5px_18px_rgba(251,191,36,0.14)]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                <Users aria-hidden="true" className="h-3.5 w-3.5" />
                Participant
              </button>
              <button
                type="button"
                aria-pressed={isAdmin}
                onClick={() => {
                  setLoginMode("admin");
                  setError("");
                }}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
                  isAdmin
                    ? "bg-amber-200 text-[#241b06] shadow-[0_5px_18px_rgba(251,191,36,0.14)]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                Admin / Staff
              </button>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-5 rounded-xl border border-rose-400/25 bg-rose-400/[0.08] px-4 py-3 text-xs leading-5 text-rose-200"
              >
                {error}
              </div>
            )}

            <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login" className="mb-2 block text-xs font-medium text-slate-300">
                  {isAdmin ? "Admin username" : "Username or email"}
                </label>
                <div className="group relative">
                  <UserRound aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-200" />
                  <input
                    id="login"
                    type="text"
                    name="login"
                    autoComplete="username"
                    spellCheck={false}
                    required
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    placeholder={isAdmin ? "e.g. admin…" : "e.g. zero_cool…"}
                    className="h-[50px] w-full rounded-xl border border-white/[0.08] bg-white/[0.045] pl-11 pr-4 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/[0.14] focus:border-cyan-200/60 focus:bg-white/[0.065] focus:ring-4 focus:ring-cyan-200/[0.07]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <div className="group relative">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-cyan-200" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password…"
                    className="h-[50px] w-full rounded-xl border border-white/[0.08] bg-white/[0.045] pl-11 pr-12 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/[0.14] focus:border-cyan-200/60 focus:bg-white/[0.065] focus:ring-4 focus:ring-cyan-200/[0.07]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-200 to-amber-300 px-4 text-sm font-bold text-[#241b06] shadow-[0_10px_28px_rgba(251,191,36,0.12)] transition duration-200 hover:-translate-y-0.5 hover:from-amber-100 hover:to-amber-200 hover:shadow-[0_14px_32px_rgba(251,191,36,0.2)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-100/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{loading ? "Signing you in…" : isAdmin ? "Open Command Center" : "Continue to Arena"}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>

            {isAdmin ? (
              <p className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs leading-5 text-slate-500">
                Restricted to authorized event organizers and staff.
              </p>
            ) : (
              <p className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-slate-400">
                New to the arena?{" "}
                <Link
                  href="/register"
                  className="rounded-sm font-semibold text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 transition hover:text-white hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                >
                  Create your team account
                </Link>
              </p>
            )}
          </section>

          <aside className="login-hero relative isolate flex min-h-[390px] flex-col overflow-hidden rounded-[22px] border border-cyan-100/[0.12] bg-[#33260c] p-6 sm:min-h-[430px] sm:p-8 lg:min-h-[460px] lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,rgba(245,158,11,0.32),transparent_58%),radial-gradient(ellipse_at_85%_12%,rgba(251,191,36,0.12),transparent_42%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgba(253,230,138,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(253,230,138,0.18)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-[9px] font-semibold tracking-[0.2em] text-cyan-100/75">
                BUILT FOR THE CURIOUS
              </span>
              <Activity aria-hidden="true" className="h-4 w-4 text-cyan-100/70" />
            </div>

            <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-8 text-center">
              <p className="max-w-sm text-2xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-3xl">
                Think sharper.
                <br />
                <span className="text-cyan-100">Play together.</span>
              </p>
              <p className="mt-3 max-w-[260px] text-xs leading-5 text-cyan-50/60">
                A home for curious minds, clever teams, and challenges worth solving.
              </p>

              <div className="relative mt-8 flex h-48 w-48 items-center justify-center sm:mt-10 sm:h-56 sm:w-56">
                <div
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full border border-cyan-100/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-7 rounded-full border border-cyan-100/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute h-36 w-36 rounded-full bg-cyan-300/20 blur-3xl"
                />
                <div className="absolute inset-4 rounded-full border border-dashed border-cyan-100/25" />
                <div className="relative grid h-24 w-24 place-items-center rounded-[28px] border border-cyan-100/25 bg-gradient-to-br from-cyan-100/20 to-teal-300/[0.06] shadow-[0_0_55px_rgba(251,191,36,0.2)] backdrop-blur-md sm:h-28 sm:w-28">
                  <Aperture aria-hidden="true" className="h-12 w-12 text-cyan-100 drop-shadow-[0_0_18px_rgba(253,230,138,0.7)] sm:h-14 sm:w-14" strokeWidth={1.2} />
                </div>
                <div className="absolute -left-1 top-9 flex items-center gap-2 rounded-xl border border-white/10 bg-[#3d2e10]/90 px-3 py-2 text-[9px] font-medium tracking-wide text-cyan-50/80 shadow-xl backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-200" />
                  RECON
                </div>
                <div className="absolute -right-3 bottom-10 flex items-center gap-2 rounded-xl border border-white/10 bg-[#3d2e10]/90 px-3 py-2 text-[9px] font-medium tracking-wide text-cyan-50/80 shadow-xl backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-200" />
                  CRYPTO
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-[9px] font-medium tracking-[0.14em] text-cyan-50/45">
              <span>LEARN · COMPETE · GROW</span>
              <span>CTFBYHEMZZZ · 24H CTF</span>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
