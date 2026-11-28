"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Shield, Flag, Trophy, Users, BookOpen, LogOut, Terminal, Eye, EyeOff, LifeBuoy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import CountdownTimer from "./CountdownTimer";
import AnnouncementStrip from "./AnnouncementStrip";

interface UserSession {
  id: string;
  username: string;
  role: "ADMIN" | "USER";
  teamId?: string | null;
  team?: {
    id: string;
    name: string;
    points: number;
    joinCode: string;
  } | null;
}

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  isAdminOnly?: boolean;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  // Distinct navigation paths: Admin Portal vs Participant Portal
  const isAdmin = user?.role === "ADMIN";

  const navItems: NavItem[] = isAdmin
    ? [
        { name: "Command Center", href: "/admin", icon: Shield, isAdminOnly: true },
        { name: "User Management", href: "/admin/users", icon: Users, isAdminOnly: true },
        { name: "Hidden Challenges", href: "/admin/hidden-challenges", icon: EyeOff, isAdminOnly: true },
        { name: "Arena Preview", href: "/arena", icon: Eye },
        { name: "Scoreboard", href: "/scoreboard", icon: Trophy },
        { name: "Rules & Guidelines", href: "/rules", icon: BookOpen },
      ]
    : [
        { name: "Arena", href: "/arena", icon: Flag },
        { name: "Scoreboard", href: "/scoreboard", icon: Trophy },
        { name: "My Team", href: "/teams", icon: Users },
        { name: "Support", href: "/support", icon: LifeBuoy },
        { name: "Rules & FAQ", href: "/rules", icon: BookOpen },
      ];

  return (
    <header className="sticky top-0 z-50 w-full overflow-x-clip border-b border-amber-200/10 bg-[#080b14]/85 shadow-[0_8px_30px_rgba(0,0,0,0.2)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 min-w-0 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link href={isAdmin ? "/admin" : "/"} className="group flex shrink-0 items-center gap-2.5">
          <div
            className={`rounded-lg border p-2 transition shadow-lg ${
              isAdmin
                ? "bg-amber-300/10 border-amber-200/25 text-amber-100 group-hover:border-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.16)]"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 group-hover:border-emerald-400 shadow-[0_0_16px_rgba(251,191,36,0.12)]"
            }`}
          >
            {isAdmin ? <Shield className="w-5 h-5" /> : <Terminal className="w-5 h-5 group-hover:scale-105 transition" />}
          </div>
          <div>
            <span className="font-mono text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              CTFBY<span className={isAdmin ? "text-amber-100" : "text-emerald-400"}>HEMZZZ</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border uppercase ${
                  isAdmin
                    ? "bg-amber-300/[0.07] text-amber-100 border-amber-200/20 font-bold"
                    : "bg-slate-800 text-slate-300 border-slate-700"
                }`}
              >
                {isAdmin ? "ORGANIZER PANEL" : "24H CTF"}
              </span>
            </span>
          </div>
        </Link>

        {/* Center: Countdown Timer */}
        <div className="hidden shrink-0 items-center 2xl:flex">
          <CountdownTimer />
        </div>

        {/* Navigation Links */}
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isSpecialAdmin = item.isAdminOnly;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-mono font-medium transition ${
                  isActive
                    ? isSpecialAdmin
                      ? "bg-amber-200/[0.1] text-amber-100 border border-amber-200/25 shadow-[0_0_12px_rgba(251,191,36,0.14)] font-bold"
                        : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(251,191,36,0.12)] font-bold"
                    : isSpecialAdmin
                    ? "text-amber-100/75 hover:bg-amber-200/[0.06] border border-amber-200/10 font-semibold"
                    : "text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Auth status & User badge */}
        <div className="flex shrink-0 items-center gap-3">
          {loading ? (
            <div className="w-20 h-8 bg-slate-800/50 animate-pulse rounded" />
          ) : user ? (
            <div className="flex items-center gap-2.5">
              {/* If Admin: show Admin Status Badge */}
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/[0.06] border border-amber-200/20 text-amber-100 text-xs font-mono font-bold"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-200" />
                  <span>ORGANIZER</span>
                  <span className="text-[10px] text-amber-100/60 font-normal">(@{user.username})</span>
                </Link>
              ) : (
                /* If Participant: show Team Badge */
                user.team && (
                  <Link
                    href="/teams"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-emerald-500/50 transition text-xs font-mono text-slate-300"
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-semibold text-white">{user.team.name}</span>
                    <span className="text-emerald-400 font-bold ml-1">{user.team.points} pts</span>
                  </Link>
                )
              )}

              <div className="flex items-center gap-2 pl-2">
                {!isAdmin && (
                  <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                    @{user.username}
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition border border-transparent hover:border-rose-500/30"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-1.5 text-xs font-mono font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.18)] transition"
              >
                Register Team
              </Link>
            </div>
          )}
        </div>
      </div>
      <AnnouncementStrip />
    </header>
  );
}
