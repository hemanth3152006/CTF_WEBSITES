"use client";

import { Fragment, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  Shield,
  PlusCircle,
  Radio,
  Terminal,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Pin,
  Clock,
  LifeBuoy,
  Users,
} from "lucide-react";

interface AdminUser {
  username: string;
  role: string;
}

interface AdminChallenge {
  id: string;
  title: string;
  category: string;
  level: number;
  points: number;
  isPaused: boolean;
  isVisible: boolean;
  solveCount: number;
  hints?: { id: string }[];
}

interface AdminSubmission {
  id: string;
  isCorrect: boolean;
  isFirstBlood: boolean;
  createdAt: string;
  submittedFlag: string;
  ipAddress?: string | null;
  team: { name: string };
  user: { username: string };
  challenge: { title: string };
}

interface AdminMember {
  id: string;
  username: string;
}

interface AdminSolve {
  points: number;
  user: { id: string };
  challenge: { title: string };
}

interface AdminHintUsage {
  user: { id: string } | null;
  hint: { cost: number; challenge: { title: string } };
}

interface AdminTeam {
  id: string;
  name: string;
  joinCode: string;
  affiliation?: string | null;
  points: number;
  isBanned: boolean;
  members: AdminMember[];
  solves: AdminSolve[];
  unlockedHints: AdminHintUsage[];
  _count?: { solves: number };
}

interface AdminAnnouncement {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

interface AdminSupportTicket {
  id: string;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  adminReply: string | null;
  createdAt: string;
  team: { name: string };
  createdBy: { username: string };
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "challenges" | "feed" | "teams" | "support" | "announcements">("overview");
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Challenges state
  const [challenges, setChallenges] = useState<AdminChallenge[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Web");
  const [newLevel, setNewLevel] = useState("1");
  const [newDifficulty, setNewDifficulty] = useState("MEDIUM");
  const [newPoints, setNewPoints] = useState("100");
  const [newFlag, setNewFlag] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newHint, setNewHint] = useState("");
  const [newHintCost, setNewHintCost] = useState("10");
  const [newFileUrl, setNewFileUrl] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [fileUploading, setFileUploading] = useState(false);

  // Feed & Teams state
  const [submissions, setSubmissions] = useState<AdminSubmission[]>([]);
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [supportTickets, setSupportTickets] = useState<AdminSupportTicket[]>([]);

  // Announcements state
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceContent, setAnnounceContent] = useState("");
  const [announcePinned, setAnnouncePinned] = useState(true);
  const [timerPaused, setTimerPaused] = useState(true);
  const [eventStarted, setEventStarted] = useState(false);
  const [timerDuration, setTimerDuration] = useState("24");
  const [timerBusy, setTimerBusy] = useState(false);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      if (meRes.ok) {
        const meData = await meRes.json();
        setCurrentUser(meData.user);
      }

      const chRes = await fetch("/api/challenges");
      if (chRes.ok) {
        const chData = await chRes.json();
        setChallenges(chData.challenges || []);
      }

      const subRes = await fetch("/api/admin/submissions");
      if (subRes.ok) {
        const subData = await subRes.json();
        setSubmissions(subData.submissions || []);
        setTeams(subData.teams || []);
      }

      const timerRes = await fetch("/api/event/timer");
      if (timerRes.ok) {
        const timerData = await timerRes.json();
        setTimerPaused(Boolean(timerData.isPaused));
        setEventStarted(Boolean(timerData.eventStarted));
      }

      const announcementsRes = await fetch("/api/admin/announcements");
      if (announcementsRes.ok) {
        const announcementsData = await announcementsRes.json();
        setAnnouncements(announcementsData.announcements || []);
      }

      const supportRes = await fetch("/api/admin/support");
      if (supportRes.ok) {
        const supportData = await supportRes.json();
        setSupportTickets(supportData.tickets || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSupportTicketUpdate = async (ticket: AdminSupportTicket, status: AdminSupportTicket["status"]) => {
    const adminReply = window.prompt("Organizer reply (optional):", ticket.adminReply || "");
    if (adminReply === null) return;

    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ticket.id, status, adminReply }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to update support ticket." });
        return;
      }
      setSupportTickets((current) => current.map((item) => item.id === ticket.id ? data.ticket : item));
      setMessage({ type: "success", text: "Support ticket updated." });
    } catch {
      setMessage({ type: "error", text: "Network error while updating support ticket." });
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;

    setFileUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/challenges/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to upload challenge file." });
        return;
      }

      setNewFileName(data.fileName);
      setNewFileUrl(data.fileUrl);
      setMessage({ type: "success", text: `${data.fileName} uploaded and attached.` });
    } catch {
      setMessage({ type: "error", text: "Failed to upload challenge file." });
    } finally {
      setFileUploading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void loadData());
    const interval = setInterval(loadData, 20000); // Poll updates every 20s
    return () => clearInterval(interval);
  }, []);

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    try {
      const res = await fetch("/api/admin/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          level: Number(newLevel),
          difficulty: newDifficulty,
          points: Number(newPoints),
          flag: newFlag,
          description: newDescription,
          fileUrl: newFileUrl || undefined,
          fileName: newFileName || undefined,
          hints: newHint ? [{ content: newHint, cost: Number(newHintCost) }] : [],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to create challenge." });
        return;
      }

      setMessage({ type: "success", text: "Challenge created and deployed to Arena!" });
      setNewTitle("");
      setNewFlag("");
      setNewDescription("");
      setNewHint("");
      setNewFileUrl("");
      setNewFileName("");
      loadData();
    } catch {
      setMessage({ type: "error", text: "Network error occurred." });
    }
  };

  const handleDeleteChallenge = async (id: string) => {
    if (!confirm("Are you sure you want to delete this challenge? This will remove all solves and submissions.")) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/challenges?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage({ type: "success", text: "Challenge deleted." });
        loadData();
      }
    } catch {
      setMessage({ type: "error", text: "Failed to delete challenge." });
    }
  };

  const handleToggleVisibility = async (id: string, isVisible: boolean) => {
    try {
      const res = await fetch("/api/admin/challenges", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isVisible: !isVisible }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to update challenge visibility." });
        return;
      }
      setMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setMessage({ type: "error", text: "Failed to update challenge visibility." });
    }
  };

  const handleToggleChallengePause = async (id: string, isPaused: boolean) => {
    let pauseMinutes = 30;
    if (!isPaused) {
      const value = prompt("Pause this challenge for how many minutes?", "30");
      if (value === null) return;
      pauseMinutes = Number(value);
      if (!Number.isFinite(pauseMinutes) || pauseMinutes < 1) {
        setMessage({ type: "error", text: "Pause duration must be at least 1 minute." });
        return;
      }
    }

    try {
      const res = await fetch("/api/admin/challenges", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: isPaused ? "resume" : "pause", pauseMinutes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to update challenge pause state." });
        return;
      }
      setMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setMessage({ type: "error", text: "Failed to update challenge pause state." });
    }
  };

  const handleTimerAction = async (action: "pause" | "start" | "start-event" | "reset" | "master-reset") => {
    if (action === "start-event" && !confirm(`Start the event with a ${timerDuration}-hour countdown?`)) return;
    if (action === "reset" && !confirm("Reset the event to not started?")) return;
    if (
      action === "master-reset" &&
      !confirm(
        "MASTER RESET: This permanently deletes all teams, scores, submissions, solves, and broadcasts. Challenges will remain. Continue?"
      )
    ) return;

    setTimerBusy(true);
    try {
      const res = await fetch("/api/admin/timer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, durationHours: Number(timerDuration) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to update event timer." });
        return;
      }
      setTimerPaused(Boolean(data.config?.isPaused));
      setEventStarted(Boolean(data.config?.eventStarted));
      setMessage({ type: "success", text: data.message });
      if (action === "master-reset") loadData();
    } catch {
      setMessage({ type: "error", text: "Failed to update event timer." });
    } finally {
      setTimerBusy(false);
    }
  };

  const handleToggleBan = async (teamId: string, currentBanned: boolean) => {
    try {
      const res = await fetch("/api/admin/teams", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, isBanned: !currentBanned }),
      });
      if (res.ok) {
        setMessage({ type: "success", text: `Team ${!currentBanned ? "disqualified" : "reinstated"}.` });
        loadData();
      }
    } catch {
      setMessage({ type: "error", text: "Failed to update team ban status." });
    }
  };

  const handleAdjustPoints = async (teamId: string) => {
    const amountStr = prompt("Enter point adjustment (e.g. 50 to add, -50 to deduct):");
    if (!amountStr) return;
    const amount = parseInt(amountStr, 10);
    if (isNaN(amount)) return;

    try {
      const res = await fetch("/api/admin/teams", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, pointsAdjustment: amount }),
      });
      if (res.ok) {
        setMessage({ type: "success", text: `Adjusted team points by ${amount}.` });
        loadData();
      }
    } catch {
      setMessage({ type: "error", text: "Failed to adjust points." });
    }
  };

  const handleRemoveMember = async (teamId: string, memberId: string, username: string) => {
    if (!confirm(`Remove @${username} from this team? Their account and submissions will be kept.`)) return;

    try {
      const res = await fetch("/api/admin/teams", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove-member", teamId, memberId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to remove team member." });
        return;
      }
      setMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setMessage({ type: "error", text: "Failed to remove team member." });
    }
  };

  const handleDeleteTeam = async (teamId: string, teamName: string) => {
    if (!confirm(`Delete team "${teamName}" permanently? This will remove its scores, solves, submissions, and hints.`)) {
      return;
    }

    try {
      const res = await fetch("/api/admin/teams", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete-team", teamId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to delete team." });
        return;
      }
      setMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setMessage({ type: "error", text: "Failed to delete team." });
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: announceTitle,
          content: announceContent,
          isPinned: announcePinned,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to broadcast announcement." });
        return;
      }

      setMessage({ type: "success", text: "Announcement broadcasted live to all teams!" });
      setAnnounceTitle("");
      setAnnounceContent("");
      setAnnouncements((current) => [data.announcement, ...current]);
    } catch {
      setMessage({ type: "error", text: "Failed to broadcast announcement." });
    }
  };

  const handleToggleAnnouncementPin = async (announcement: AdminAnnouncement) => {
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: announcement.id, isPinned: !announcement.isPinned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to update announcement pin." });
        return;
      }

      setMessage({ type: "success", text: data.message });
      setAnnouncements((current) =>
        current
          .map((item) => (item.id === announcement.id ? data.announcement : item))
          .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      );
    } catch {
      setMessage({ type: "error", text: "Failed to update announcement pin." });
    }
  };

  const handleDeleteAnnouncement = async (announcement: AdminAnnouncement) => {
    if (!confirm(`Delete "${announcement.title}" permanently?`)) return;

    try {
      const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(announcement.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to delete announcement." });
        return;
      }

      setMessage({ type: "success", text: data.message });
      setAnnouncements((current) => current.filter((item) => item.id !== announcement.id));
    } catch {
      setMessage({ type: "error", text: "Failed to delete announcement." });
    }
  };

  const correctSubmissionCount = submissions.filter((submission) => submission.isCorrect).length;
  const recentSubmissions = [...submissions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);
  const challengeCategoryCounts = challenges.reduce<Record<string, number>>((counts, challenge) => {
    counts[challenge.category] = (counts[challenge.category] || 0) + 1;
    return counts;
  }, {});
  const challengeCategoryStats = Object.entries(challengeCategoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCategoryCount = challengeCategoryStats[0]?.[1] || 1;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center font-mono">
        Loading Command Center...
      </div>
    );
  }

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-mono">
        <Navbar />
        <div className="max-w-md mx-auto mt-20 p-8 rounded-xl bg-slate-900 border border-rose-500/30 text-center">
          <Shield className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white mb-2">Restricted Access</h2>
          <p className="text-xs text-slate-400">
            You must be logged in as an Administrator to access the Command Center.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard min-h-screen overflow-x-hidden bg-[#c8c9ca] px-4 py-5 text-slate-100 sm:px-8 sm:py-8 lg:p-10">
      <div className="mx-auto w-full max-w-[1180px] overflow-hidden rounded-[26px] border border-white/10 bg-[#0b0c0d] shadow-[0_32px_90px_rgba(0,0,0,0.28)]">
        <Navbar />

      <main className="w-full px-5 py-7 font-sans sm:px-8 lg:px-9">
        {/* Header */}
        <div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-amber-200/75">
              <Shield className="h-3.5 w-3.5" />
              YOUR EVENT AT A GLANCE
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">
              Stay on top of the CTF
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Your command center for challenges, teams, submissions, and event operations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("challenges")}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-amber-200 px-4 text-xs font-bold text-[#17150d] transition hover:-translate-y-0.5 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200/30 sm:self-auto"
          >
            <PlusCircle className="h-4 w-4" />
            Create Challenge
          </button>
        </div>

        {/* Global Feedback Alert */}
        {message && (
          <div
            className={`mt-4 p-3 rounded-lg border text-xs flex items-center gap-2 ${
              message.type === "success"
                ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300"
                : "bg-rose-950/40 border-rose-500/50 text-rose-300"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <section className="mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-white/[0.08] bg-[#151617] p-4 sm:p-5 lg:grid-cols-[minmax(210px,0.7fr)_minmax(0,1.7fr)] lg:items-center">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/15 bg-amber-200/[0.08] text-amber-100">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[9px] font-semibold tracking-[0.18em] text-slate-500">EVENT CONTROL</p>
              <h2 className="mt-1 text-sm font-semibold text-white">{
                !eventStarted ? "Ready when you are" : timerPaused ? "Event is paused" : "Event is live"
              }</h2>
              <p className="mt-1 text-[11px] leading-5 text-slate-400">Manage the competition timer and event state.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs lg:justify-end">
            <label htmlFor="timer-duration" className="text-slate-400">Duration (hours)</label>
            <input
              id="timer-duration"
              type="number"
              min={1}
              max={168}
              value={timerDuration}
              onChange={(e) => setTimerDuration(e.target.value)}
              className="w-16 rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-white focus:outline-none focus:border-amber-200/60 focus:ring-2 focus:ring-amber-200/10"
            />
            <button
              type="button"
              disabled={timerBusy}
              onClick={() => handleTimerAction("start-event")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/20 bg-amber-200/[0.08] px-3 py-1.5 font-semibold text-amber-100 transition hover:bg-amber-200/[0.14] disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {eventStarted ? "Restart Event" : "Start Event"}
            </button>
            <button
              type="button"
              disabled={timerBusy || !eventStarted}
              onClick={() => handleTimerAction(timerPaused ? "start" : "pause")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-bold transition disabled:opacity-50 ${
                timerPaused
                  ? "bg-amber-200/[0.08] text-amber-100 border-amber-200/20 hover:bg-amber-200/[0.14]"
                  : "bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]"
              }`}
            >
              {timerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {timerPaused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              disabled={timerBusy}
              onClick={() => handleTimerAction("reset")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-semibold text-slate-300 transition hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Timer
            </button>
            <button
              type="button"
              disabled={timerBusy}
              onClick={() => handleTimerAction("master-reset")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/20 bg-rose-300/[0.06] px-3 py-1.5 font-semibold text-rose-200 transition hover:bg-rose-300/[0.12] disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Master Reset
            </button>
          </div>
        </section>

        {/* Tabs */}
        <nav aria-label="Organizer dashboard sections" className="mt-6 flex gap-6 overflow-x-auto border-b border-white/10">
          <button
            aria-pressed={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "overview"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            Overview
          </button>
          <button
            aria-pressed={activeTab === "challenges"}
            onClick={() => setActiveTab("challenges")}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "challenges"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            Challenges ({challenges.length})
          </button>
          <button
            aria-pressed={activeTab === "feed"}
            onClick={() => setActiveTab("feed")}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "feed"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-200" />
            Submissions ({submissions.length})
          </button>
          <button
            aria-pressed={activeTab === "teams"}
            onClick={() => setActiveTab("teams")}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "teams"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            Teams ({teams.length})
          </button>
          <button
            aria-pressed={activeTab === "announcements"}
            onClick={() => setActiveTab("announcements")}
            className={`shrink-0 border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "announcements"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            Announcements
          </button>
          <button
            aria-pressed={activeTab === "support"}
            onClick={() => setActiveTab("support")}
            className={`flex shrink-0 items-center border-b-2 px-1 py-3 text-xs font-medium transition ${
              activeTab === "support"
                ? "border-amber-200 text-white"
                : "border-transparent text-slate-500 hover:text-slate-200"
            }`}
          >
            <LifeBuoy aria-hidden="true" className="mr-1.5 h-3.5 w-3.5" />
            Support ({supportTickets.filter((ticket) => ticket.status !== "RESOLVED").length})
          </button>
        </nav>

        {activeTab === "overview" && (
          <section aria-label="Competition overview" className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Challenges",
                  value: challenges.length,
                  note: `${challenges.filter((challenge) => challenge.isVisible && !challenge.isPaused).length} active`,
                  icon: Shield,
                },
                {
                  label: "Teams",
                  value: teams.length,
                  note: "registered competitors",
                  icon: Users,
                },
                {
                  label: "Submissions",
                  value: submissions.length,
                  note: "flag attempts received",
                  icon: Radio,
                },
                {
                  label: "Correct flags",
                  value: correctSubmissionCount,
                  note: "accepted submissions",
                  icon: CheckCircle2,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <article key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#151617] p-4 transition hover:border-white/[0.15]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400">{stat.label}</p>
                        <p className="mt-3 text-3xl font-semibold tracking-tight text-white tabular-nums">{stat.value}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{stat.note}</p>
                      </div>
                      <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-100/10 bg-amber-100/[0.06] text-amber-100/80">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.8fr)]">
              <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151617]">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Recent submissions</h2>
                    <p className="mt-1 text-[10px] text-slate-500">Latest activity from teams in the arena</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("feed")}
                    className="shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-amber-100/80 transition hover:bg-white/[0.06] hover:text-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/50"
                  >
                    View all
                  </button>
                </div>
                {recentSubmissions.length === 0 ? (
                  <p className="px-5 py-10 text-center text-xs text-slate-500">No submissions yet. Activity will appear here as teams compete.</p>
                ) : (
                  <ul className="divide-y divide-white/[0.06]">
                    {recentSubmissions.map((submission) => (
                      <li key={submission.id} className="flex items-center gap-3 px-5 py-3.5">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${submission.isCorrect ? "bg-emerald-300" : "bg-slate-500"}`} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs text-slate-200">
                            <span className="font-semibold text-white">{submission.team.name}</span>
                            <span className="text-slate-500"> · @{submission.user.username}</span>
                          </p>
                          <p className="mt-1 truncate text-[10px] text-slate-500">{submission.challenge.title}</p>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-medium ${
                          submission.isCorrect
                            ? "border-emerald-200/15 bg-emerald-200/[0.06] text-emerald-200"
                            : "border-white/10 bg-white/[0.03] text-slate-400"
                        }`}>
                          {submission.isCorrect ? "Accepted" : "Incorrect"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-white/[0.08] bg-[#151617] p-5">
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-white">Challenge mix</h2>
                  <p className="mt-1 text-[10px] text-slate-500">Challenges by category</p>
                </div>
                {challengeCategoryStats.length === 0 ? (
                  <p className="py-5 text-center text-xs text-slate-500">Create a challenge to see category stats.</p>
                ) : (
                  <div className="space-y-4">
                    {challengeCategoryStats.map(([category, count]) => (
                      <div key={category}>
                        <div className="mb-2 flex items-center justify-between gap-3 text-[10px]">
                          <span className="truncate text-slate-300">{category}</span>
                          <span className="shrink-0 tabular-nums text-slate-500">{count}</span>
                        </div>
                        <div
                          role="img"
                          aria-label={`${category}: ${count} challenges`}
                          className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-200/80 to-amber-100/30"
                            style={{ width: `${(count / maxCategoryCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </section>
        )}

        {/* Tab 1: Challenges Management */}
        {activeTab === "challenges" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Create Challenge Form */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
              <h3 className="font-bold text-sm text-white mb-4 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-amber-200" />
                <span>Create New Challenge</span>
              </h3>

              <form onSubmit={handleCreateChallenge} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Kernel Memory Leak"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    >
                      <option value="Web">Web</option>
                      <option value="Crypto">Crypto</option>
                      <option value="Forensics">Forensics</option>
                      <option value="Reverse">Reverse</option>
                      <option value="OSINT">OSINT</option>
                      <option value="Misc">Misc</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">Level</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={newLevel}
                      onChange={(e) => setNewLevel(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 mb-1">Difficulty</label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    >
                      <option value="EASY">EASY</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HARD">HARD</option>
                      <option value="INSANE">INSANE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">Points</label>
                    <input
                      type="number"
                      step={50}
                      required
                      value={newPoints}
                      onChange={(e) => setNewPoints(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">
                    Plaintext Flag (Will be Salted & Hashed)
                  </label>
                  <input
                    type="text"
                    required
                    value={newFlag}
                    onChange={(e) => setNewFlag(e.target.value)}
                    placeholder="CTF{secret_flag_value}"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Enter challenge briefing..."
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 mb-1">Optional Hint</label>
                    <input
                      type="text"
                      value={newHint}
                      onChange={(e) => setNewHint(e.target.value)}
                      placeholder="Hint text..."
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Hint Cost (Pts)</label>
                    <input
                      type="number"
                      value={newHintCost}
                      onChange={(e) => setNewHintCost(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 mb-1">Challenge File</label>
                    <label
                      htmlFor="challenge-file-upload"
                      className={`flex items-center justify-center gap-2 w-full px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${
                        fileUploading
                          ? "border-slate-700 bg-slate-900 text-slate-500 cursor-wait"
                          : "border-amber-200/25 bg-amber-200/[0.06] text-amber-100 hover:bg-amber-200/[0.12]"
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {fileUploading ? "Uploading..." : "Choose File"}
                    </label>
                    <input
                      id="challenge-file-upload"
                      type="file"
                      disabled={fileUploading}
                      onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                      className="sr-only"
                    />
                    <input
                      type="text"
                      value={newFileUrl}
                      onChange={(e) => setNewFileUrl(e.target.value)}
                      placeholder="/challenges/task.zip"
                      className="w-full mt-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">File Name</label>
                    <input
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="task.zip"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-amber-200 hover:bg-amber-100 text-[#17150d] font-bold transition mt-2"
                >
                  Deploy Challenge
                </button>
              </form>
            </div>

            {/* Existing Challenges List */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-bold text-sm text-white mb-2">
                Active Challenges ({challenges.length})
              </h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {challenges.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white text-sm">{c.title}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {c.category}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-200/[0.08] text-amber-100 border border-amber-200/15">
                          L{c.level}
                        </span>
                        <span className="text-amber-100 font-bold">{c.points} pts</span>
                        <span className={`px-1.5 py-0.5 rounded border ${
                          c.isPaused
                            ? "bg-rose-500/10 text-rose-300 border-rose-500/30"
                            : c.isVisible
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                        }`}>
                          {c.isPaused ? "PAUSED" : c.isVisible ? "VISIBLE" : "HIDDEN"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {c.solveCount} solves • {c.hints?.length || 0} hints
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleChallengePause(c.id, Boolean(c.isPaused))}
                        className={`p-2 rounded-lg transition border border-transparent ${
                          c.isPaused
                            ? "text-emerald-300 hover:bg-emerald-500/10 hover:border-emerald-500/30"
                            : "text-amber-300 hover:bg-amber-500/10 hover:border-amber-500/30"
                        }`}
                        title={c.isPaused ? "Resume Challenge" : "Pause Challenge"}
                        aria-label={c.isPaused ? `Resume ${c.title}` : `Pause ${c.title}`}
                      >
                        {c.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleToggleVisibility(c.id, c.isVisible)}
                        className={`p-2 rounded-lg transition border border-transparent ${
                          c.isVisible
                            ? "text-amber-300 hover:bg-amber-500/10 hover:border-amber-500/30"
                            : "text-emerald-300 hover:bg-emerald-500/10 hover:border-emerald-500/30"
                        }`}
                        title={c.isVisible ? "Hide Challenge" : "Show Challenge"}
                        aria-label={c.isVisible ? `Hide ${c.title}` : `Show ${c.title}`}
                      >
                        {c.isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteChallenge(c.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition border border-transparent hover:border-rose-500/30"
                        title="Delete Challenge"
                        aria-label={`Delete ${c.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Live Flag Submissions & Anti-Cheat */}
        {activeTab === "feed" && (
          <div className="mt-6 bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl text-xs">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Live Flag Verification & Anti-Cheat Stream</span>
              </div>
              <span className="text-slate-500 text-[11px]">
                Showing last {submissions.length} attempts
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Team</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Challenge</th>
                    <th className="py-3 px-4">Submitted String</th>
                    <th className="py-3 px-4">Client IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {submissions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No submissions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    submissions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-4">
                          {s.isCorrect ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {s.isFirstBlood ? "🩸 1st BLOOD" : "CORRECT"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400">
                              <XCircle className="w-3.5 h-3.5" /> INCORRECT
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-slate-400 text-[11px]">
                          {new Date(s.createdAt).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 px-4 font-bold text-white">{s.team.name}</td>
                        <td className="py-2.5 px-4 text-slate-400">@{s.user.username}</td>
                        <td className="py-2.5 px-4 text-slate-300">{s.challenge.title}</td>
                        <td className="py-2.5 px-4 text-slate-400 text-[11px] font-mono">
                          {s.submittedFlag}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 text-[11px]">
                          {s.ipAddress || "127.0.0.1"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Team Moderation */}
        {activeTab === "teams" && (
          <div className="mt-6 bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl text-xs">
            <div className="p-4 border-b border-slate-800 font-bold text-white bg-slate-950/50">
              Registered Teams & Disqualification Controls
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Team Name</th>
                    <th className="py-3 px-4">Join Code</th>
                    <th className="py-3 px-4">Affiliation</th>
                    <th className="py-3 px-4">Members</th>
                    <th className="py-3 px-4">Points</th>
                    <th className="py-3 px-4">Solves</th>
                    <th className="py-3 px-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {teams.map((t) => (
                    <Fragment key={t.id}>
                    <tr className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <span>{t.name}</span>
                        {t.isBanned && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 font-bold">
                            BANNED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400">{t.joinCode}</td>
                      <td className="py-3 px-4 text-slate-400">{t.affiliation || "—"}</td>
                      <td className="py-3 px-4 text-slate-300">
                        <div className="flex flex-wrap gap-1.5">
                          {t.members.map((m) => (
                            <span key={m.id} className="inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-1">
                              <span>{m.username}</span>
                              <button
                                type="button"
                                title={`Remove @${m.username}`}
                                aria-label={`Remove @${m.username} from ${t.name}`}
                                onClick={() => handleRemoveMember(t.id, m.id, m.username)}
                                className="text-rose-400 hover:text-rose-300"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-amber-100">{t.points}</td>
                      <td className="py-3 px-4 text-slate-300">{t._count?.solves || 0}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleAdjustPoints(t.id)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                        >
                          Adjust Pts
                        </button>
                        <button
                          onClick={() => handleToggleBan(t.id, t.isBanned)}
                          className={`px-2.5 py-1 rounded border ${
                            t.isBanned
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : "bg-rose-500/20 text-rose-400 border-rose-500/30"
                          }`}
                        >
                          {t.isBanned ? "Unban" : "Disqualify"}
                        </button>
                        <button
                          onClick={() => handleDeleteTeam(t.id, t.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete Team
                        </button>
                      </td>
                    </tr>
                    {t.members.length > 1 && (
                      <tr className="bg-slate-950/40">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                            Member activity and hint usage
                          </div>
                          <div className="grid gap-2 lg:grid-cols-2">
                            {t.members.map((member) => {
                              const memberSolves = (t.solves || []).filter((solve) => solve.user?.id === member.id);
                              const memberHints = (t.unlockedHints || []).filter((unlock) => unlock.user?.id === member.id);

                              return (
                                <div key={member.id} className="rounded border border-slate-800 bg-slate-900/80 p-3">
                                  <div className="mb-2 font-bold text-white">@{member.username}</div>
                                  <div className="space-y-1.5 text-[11px]">
                                    <div>
                                      <span className="text-slate-500">Completed: </span>
                                      {memberSolves.length > 0 ? (
                                        <span className="text-emerald-300">
                                          {memberSolves.map((solve) => `${solve.challenge.title} (+${solve.points})`).join(", ")}
                                        </span>
                                      ) : (
                                        <span className="text-slate-500">None</span>
                                      )}
                                    </div>
                                    <div>
                                      <span className="text-slate-500">Hints used: </span>
                                      {memberHints.length > 0 ? (
                                        <span className="text-amber-300">
                                          {memberHints.map((unlock) => `${unlock.hint.challenge.title} (-${unlock.hint.cost})`).join(", ")}
                                        </span>
                                      ) : (
                                        <span className="text-slate-500">None</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          {(t.unlockedHints || []).some((unlock) => !unlock.user) && (
                            <div className="mt-2 text-[11px] text-slate-500">
                              Legacy hint usage without member attribution: {(t.unlockedHints || [])
                                .filter((unlock) => !unlock.user)
                                .map((unlock) => `${unlock.hint.challenge.title} (-${unlock.hint.cost})`)
                                .join(", ")}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "support" && (
          <div className="mt-6 bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl text-xs">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="font-bold text-white flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-amber-200" />
                <span>Team Support Queue</span>
              </div>
              <span className="text-slate-500">{supportTickets.length} total · {supportTickets.filter((ticket) => ticket.status !== "RESOLVED").length} open</span>
            </div>
            <div className="divide-y divide-slate-800/60">
              {supportTickets.length === 0 ? (
                <p className="py-10 text-center text-slate-500">No support tickets have been raised.</p>
              ) : supportTickets.map((ticket) => (
                <article key={ticket.id} className="p-4 hover:bg-slate-800/30">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-white">{ticket.subject}</h3>
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${ticket.status === "RESOLVED" ? "text-emerald-300 border-emerald-500/40" : ticket.status === "IN_PROGRESS" ? "text-amber-300 border-amber-500/40" : "text-amber-100 border-amber-200/25"}`}>
                          {ticket.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] font-mono text-slate-500">{ticket.team.name} · @{ticket.createdBy.username} · {new Date(ticket.createdAt).toLocaleString()}</p>
                      <p className="mt-3 text-slate-300 whitespace-pre-wrap">{ticket.message}</p>
                      {ticket.adminReply && <p className="mt-2 text-emerald-300"><span className="font-bold">Previous reply:</span> {ticket.adminReply}</p>}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {ticket.status !== "IN_PROGRESS" && <button onClick={() => handleSupportTicketUpdate(ticket, "IN_PROGRESS")} className="rounded border border-amber-500/40 px-2 py-1 text-[10px] text-amber-300 hover:bg-amber-500/10">Mark in progress</button>}
                      {ticket.status !== "RESOLVED" && <button onClick={() => handleSupportTicketUpdate(ticket, "RESOLVED")} className="rounded border border-emerald-500/40 px-2 py-1 text-[10px] text-emerald-300 hover:bg-emerald-500/10">Resolve</button>}
                      {ticket.status === "RESOLVED" && <button onClick={() => handleSupportTicketUpdate(ticket, "OPEN")} className="rounded border border-amber-200/25 px-2 py-1 text-[10px] text-amber-100 hover:bg-amber-200/[0.08]">Reopen</button>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Broadcast Announcements */}
        {activeTab === "announcements" && (
          <div className="mt-6 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6 items-start">
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 text-xs">
              <h3 className="font-bold text-sm text-white mb-4 flex items-center gap-2">
                <Radio className="w-4 h-4 text-amber-200" />
                <span>Broadcast Live Announcement</span>
              </h3>

              <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                <div>
                  <label className="block text-slate-300 mb-1">Headline</label>
                  <input
                    type="text"
                    required
                    value={announceTitle}
                    onChange={(e) => setAnnounceTitle(e.target.value)}
                    placeholder="e.g. Hint released for Crypto Level 3"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Message Content</label>
                  <textarea
                    rows={4}
                    required
                    value={announceContent}
                    onChange={(e) => setAnnounceContent(e.target.value)}
                    placeholder="Provide full announcement details..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-300 resize-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="pinned"
                    checked={announcePinned}
                    onChange={(e) => setAnnouncePinned(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-amber-300"
                  />
                  <label htmlFor="pinned" className="text-slate-300 cursor-pointer">
                    Pin to top of participant dashboards
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-amber-200 hover:bg-amber-100 text-[#17150d] font-bold transition shadow-[0_0_12px_rgba(251,191,36,0.18)]"
                >
                  Send Broadcast
                </button>
              </form>
            </div>

            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 text-xs">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-bold text-sm text-white">Sent Announcements</h3>
                <span className="text-slate-500">{announcements.length} total</span>
              </div>

              {announcements.length === 0 ? (
                <p className="py-8 text-center text-slate-500">No announcements have been sent.</p>
              ) : (
                <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-1">
                  {announcements.map((announcement) => (
                    <div key={announcement.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-white break-words">{announcement.title}</h4>
                            {announcement.isPinned && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                                <Pin className="w-3 h-3" /> PINNED
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-slate-300 whitespace-pre-wrap break-words">{announcement.content}</p>
                          <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-500">
                            <Clock className="w-3 h-3" />
                            {new Date(announcement.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleAnnouncementPin(announcement)}
                            className="rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-300 hover:border-amber-400 hover:text-amber-300"
                          >
                            {announcement.isPinned ? "Unpin" : "Pin"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(announcement)}
                            className="rounded border border-red-900/70 px-2 py-1 text-[10px] text-red-300 hover:border-red-400 hover:text-red-200"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
