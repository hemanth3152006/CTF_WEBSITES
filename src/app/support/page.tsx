"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, LifeBuoy, Send, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";

type Ticket = {
  id: string;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  adminReply: string | null;
  createdAt: string;
  createdBy: { username: string };
};

const statusLabel: Record<Ticket["status"], string> = {
  OPEN: "OPEN",
  IN_PROGRESS: "IN PROGRESS",
  RESOLVED: "RESOLVED",
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = async () => {
    try {
      const response = await fetch("/api/support");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Failed to load support tickets.");
        return;
      }
      setTickets(data.tickets || []);
    } catch {
      setError("Network error while loading support tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void loadTickets());
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Failed to raise support ticket.");
        return;
      }
      setSubject("");
      setMessage("");
      setSuccess("Ticket raised. The organizers will review it shortly.");
      setTickets((current) => [data.ticket, ...current]);
    } catch {
      setError("Network error while raising support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <LifeBuoy className="w-5 h-5 text-amber-300" />
            <h1 className="text-2xl sm:text-3xl font-extrabold font-mono text-white">SUPPORT DESK</h1>
          </div>
          <p className="text-xs sm:text-sm font-mono text-slate-400">
            Raise a ticket when your team needs help from the organizers. Include challenge names, error messages, and useful context.
          </p>
        </div>

        {error && <div className="mb-5 p-3 rounded-lg bg-rose-950/40 border border-rose-500/50 text-rose-300 font-mono text-xs">{error}</div>}
        {success && <div className="mb-5 p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 font-mono text-xs">{success}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-6">
          <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4 h-fit">
            <h2 className="font-mono font-bold text-white flex items-center gap-2"><Send className="w-4 h-4 text-amber-300" /> Raise a Ticket</h2>
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Subject</label>
              <input required maxLength={120} value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Challenge file is unavailable" className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-amber-300" />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">What do you need help with?</label>
              <textarea required maxLength={2000} rows={7} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Describe the issue clearly..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-amber-300 resize-none" />
            </div>
            <button disabled={submitting} className="w-full py-2.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-mono font-bold text-xs transition disabled:opacity-50">
              {submitting ? "Raising Ticket..." : "Raise Support Ticket"}
            </button>
          </form>

          <section className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
            <h2 className="font-mono font-bold text-white flex items-center gap-2 mb-4"><ShieldAlert className="w-4 h-4 text-amber-400" /> Your Team&apos;s Tickets</h2>
            {loading ? <p className="text-xs font-mono text-slate-500">Loading tickets...</p> : tickets.length === 0 ? (
              <p className="py-10 text-center text-xs font-mono text-slate-500">No tickets raised yet.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((ticket) => (
                  <article key={ticket.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-white">{ticket.subject}</h3>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-1 rounded border ${ticket.status === "RESOLVED" ? "text-emerald-300 border-emerald-500/40 bg-emerald-500/10" : ticket.status === "IN_PROGRESS" ? "text-amber-300 border-amber-500/40 bg-amber-500/10" : "text-slate-300 border-slate-500/40 bg-slate-500/10"}`}>
                        {ticket.status === "RESOLVED" ? <CheckCircle2 className="w-3 h-3" /> : <Clock3 className="w-3 h-3" />}
                        {statusLabel[ticket.status]}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-300 whitespace-pre-wrap">{ticket.message}</p>
                    <p className="mt-3 text-[10px] font-mono text-slate-500">{ticket.createdBy.username} · {new Date(ticket.createdAt).toLocaleString()}</p>
                    {ticket.adminReply && <div className="mt-3 rounded border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-100"><span className="font-bold text-emerald-400">Organizer reply:</span> {ticket.adminReply}</div>}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
        <p className="mt-6 text-center text-[11px] font-mono text-slate-500">Need to manage your team instead? <Link href="/teams" className="text-emerald-400 hover:underline">Open team dashboard</Link>.</p>
      </main>
    </div>
  );
}
