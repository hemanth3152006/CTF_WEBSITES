"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ArrowLeft, Shield, Trash2, UserPlus } from "lucide-react";

interface ManagedUser {
  id: string;
  username: string;
  email: string;
  role: "USER" | "ADMIN";
  teamId: string | null;
  team: { id: string; name: string } | null;
  createdAt: string;
}

interface Team { id: string; name: string }

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "USER", teamId: "" });
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [editForm, setEditForm] = useState({ username: "", email: "", password: "", role: "USER", teamId: "" });

  const loadUsers = async () => {
    const res = await fetch("/api/admin/users");
    const data = await res.json();
    if (res.ok) {
      setUsers(data.users || []);
      setTeams(data.teams || []);
    } else setMessage({ type: "error", text: data.error || "Failed to load users." });
    setLoading(false);
  };

  useEffect(() => {
    queueMicrotask(() => void loadUsers());
  }, []);

  const createUser = async (event: FormEvent) => {
    event.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "error", text: data.error || "Failed to create user." });
      return;
    }
    setMessage({ type: "success", text: "User created successfully." });
    setForm({ username: "", email: "", password: "", role: "USER", teamId: "" });
    await loadUsers();
  };

  const editUser = async (user: ManagedUser) => {
    setEditingUser(user);
    setEditForm({
      username: user.username,
      email: user.email,
      password: "",
      role: user.role,
      teamId: user.teamId || "",
    });
  };

  const saveUser = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingUser) return;

    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingUser.id,
        ...editForm,
        ...(editForm.password ? { password: editForm.password } : {}),
      }),
    });
    const data = await res.json();
    setMessage({ type: res.ok ? "success" : "error", text: data.message || data.error || "User update failed." });
    if (res.ok) {
      setEditingUser(null);
      await loadUsers();
    }
  };

  const deleteUser = async (user: ManagedUser) => {
    if (!window.confirm(`Delete @${user.username}? This cannot be undone.`)) return;
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id }),
    });
    const data = await res.json();
    setMessage({ type: res.ok ? "success" : "error", text: data.message || data.error || "User deletion failed." });
    if (res.ok) await loadUsers();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/admin" className="mb-5 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Command Center
        </Link>
        <div className="flex items-center gap-3 border-b border-slate-800 pb-6">
          <Shield className="h-6 w-6 text-rose-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">USER MANAGEMENT</h1>
            <p className="mt-1 text-xs text-slate-400">Create accounts, change roles, assign teams, reset passwords, and remove users.</p>
          </div>
        </div>

        {message && <div className={`mt-5 border p-3 text-xs ${message.type === "success" ? "border-emerald-500/40 text-emerald-300" : "border-rose-500/40 text-rose-300"}`}>{message.text}</div>}

        <form onSubmit={createUser} className="mt-6 grid gap-3 border border-slate-800 bg-slate-900/70 p-5 md:grid-cols-6">
          <input required minLength={3} placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="field" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" />
          <input required minLength={6} type="password" placeholder="Temporary password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="field"><option value="USER">USER</option><option value="ADMIN">ADMIN</option></select>
          <select value={form.teamId} onChange={(e) => setForm({ ...form, teamId: e.target.value })} className="field"><option value="">No team</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select>
          <button className="inline-flex items-center justify-center gap-2 bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400"><UserPlus className="h-4 w-4" /> Add user</button>
        </form>

        {editingUser && (
          <form onSubmit={saveUser} className="mt-4 grid gap-3 border border-cyan-500/30 bg-cyan-950/10 p-5 md:grid-cols-6">
            <div className="md:col-span-6 flex items-center justify-between">
              <h2 className="text-sm font-bold text-cyan-300">EDIT @{editingUser.username}</h2>
              <button type="button" onClick={() => setEditingUser(null)} className="text-xs text-slate-400 hover:text-white">Cancel</button>
            </div>
            <input required minLength={3} placeholder="Username" value={editForm.username} onChange={(e) => setEditForm({ ...editForm, username: e.target.value })} className="field" />
            <input required type="email" placeholder="Email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="field" />
            <input minLength={6} type="password" placeholder="New password (optional)" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} className="field" />
            <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })} className="field">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <select value={editForm.teamId} onChange={(e) => setEditForm({ ...editForm, teamId: e.target.value })} className="field">
              <option value="">No team</option>
              {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
            <button className="bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-300">Save changes</button>
          </form>
        )}

        <div className="mt-6 overflow-x-auto border border-slate-800 bg-slate-900/50">
          {loading ? <p className="p-6 text-sm text-slate-400">Loading users...</p> : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-500"><tr><th className="p-4">USER</th><th className="p-4">EMAIL</th><th className="p-4">ROLE</th><th className="p-4">TEAM</th><th className="p-4">ACTIONS</th></tr></thead>
              <tbody>{users.map((user) => <tr key={user.id} className="border-b border-slate-800/70">
                <td className="p-4 font-bold text-white">@{user.username}</td><td className="p-4 text-slate-400">{user.email}</td>
                <td className="p-4"><span className={user.role === "ADMIN" ? "text-rose-300" : "text-emerald-300"}>{user.role}</span></td>
                <td className="p-4 text-slate-400">{user.team?.name || "No team"}</td>
                <td className="flex gap-2 p-4"><button onClick={() => void editUser(user)} className="border border-cyan-500/30 px-3 py-1 text-cyan-300 hover:bg-cyan-500/10">Edit</button><button onClick={() => void deleteUser(user)} className="border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/10" title="Delete user"><Trash2 className="h-4 w-4" /></button></td>
              </tr>)}</tbody>
            </table>
          )}
        </div>
      </main>
      <style jsx>{`.field { width: 100%; border: 1px solid rgb(51 65 85); background: rgb(2 6 23); padding: .55rem .7rem; color: white; font: inherit; font-size: .75rem; }`}</style>
    </div>
  );
}
