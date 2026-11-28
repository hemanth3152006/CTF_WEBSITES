import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";

async function requireAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

async function validateTeamId(teamId: unknown) {
  if (teamId === undefined || teamId === null || teamId === "") return null;
  if (typeof teamId !== "string") return "Team ID must be a string.";
  const team = await prisma.team.findUnique({ where: { id: teamId }, select: { id: true } });
  return team ? null : "Selected team was not found.";
}

const userSelect = {
  id: true,
  username: true,
  email: true,
  role: true,
  teamId: true,
  team: { select: { id: true, name: true } },
  createdAt: true,
} as const;

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });

    const [users, teams] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: "desc" }, select: userSelect }),
      prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    ]);

    return NextResponse.json({ success: true, users, teams });
  } catch (error) {
    console.error("Admin users fetch error:", error);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });

    const { username, email, password, role = "USER", teamId } = await req.json();
    if (typeof username !== "string" || username.trim().length < 3 ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || password.length < 6) {
      return NextResponse.json({ error: "Username, email, and password are required. Password must be at least 6 characters." }, { status: 400 });
    }
    if (role !== "USER" && role !== "ADMIN") {
      return NextResponse.json({ error: "Invalid user role." }, { status: 400 });
    }
    const teamError = await validateTeamId(teamId);
    if (teamError) return NextResponse.json({ error: teamError }, { status: 400 });

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findFirst({
      where: { OR: [{ username: normalizedUsername }, { email: normalizedEmail }] },
      select: { id: true },
    });
    if (existing) return NextResponse.json({ error: "Username or email is already in use." }, { status: 409 });

    const created = await prisma.user.create({
      data: {
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash: await hashPassword(password),
        role,
        teamId: teamId || null,
      },
      select: userSelect,
    });

    return NextResponse.json({ success: true, user: created }, { status: 201 });
  } catch (error) {
    console.error("Admin user creation error:", error);
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });

    const { id, username, email, password, role, teamId } = await req.json();
    if (typeof id !== "string" || !id) return NextResponse.json({ error: "User ID is required." }, { status: 400 });
    if (role !== undefined && role !== "USER" && role !== "ADMIN") {
      return NextResponse.json({ error: "Invalid user role." }, { status: 400 });
    }
    if (password !== undefined && (typeof password !== "string" || password.length < 6)) {
      return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
    }
    const teamError = await validateTeamId(teamId);
    if (teamError) return NextResponse.json({ error: teamError }, { status: 400 });

    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
    if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (id === admin.id && role === "USER") {
      return NextResponse.json({ error: "You cannot remove your own administrator access." }, { status: 400 });
    }
    if (target.role === "ADMIN" && role === "USER") {
      const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
      if (adminCount <= 1) return NextResponse.json({ error: "At least one administrator must remain." }, { status: 400 });
    }

    const data: {
      username?: string;
      email?: string;
      passwordHash?: string;
      role?: "USER" | "ADMIN";
      teamId?: string | null;
    } = {};
    if (typeof username === "string") {
      if (username.trim().length < 3) return NextResponse.json({ error: "Username must be at least 3 characters." }, { status: 400 });
      data.username = username.trim();
    }
    if (typeof email === "string") {
      if (!email.trim()) return NextResponse.json({ error: "Email cannot be empty." }, { status: 400 });
      data.email = email.trim().toLowerCase();
    }
    if (typeof password === "string") data.passwordHash = await hashPassword(password);
    if (role) data.role = role;
    if (teamId !== undefined) data.teamId = teamId || null;

    const duplicate = await prisma.user.findFirst({
      where: {
        OR: [
          ...(data.username ? [{ username: data.username }] : []),
          ...(data.email ? [{ email: data.email }] : []),
        ],
        NOT: { id },
      },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "Username or email is already in use." }, { status: 409 });

    const updated = await prisma.user.update({ where: { id }, data, select: userSelect });
    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    console.error("Admin user update error:", error);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });

    const { id } = await req.json();
    if (typeof id !== "string" || !id) return NextResponse.json({ error: "User ID is required." }, { status: 400 });
    if (id === admin.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });

    const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
    if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (target.role === "ADMIN" && (await prisma.user.count({ where: { role: "ADMIN" } })) <= 1) {
      return NextResponse.json({ error: "At least one administrator must remain." }, { status: 400 });
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "User deleted." });
  } catch (error) {
    console.error("Admin user deletion error:", error);
    return NextResponse.json({ error: "Failed to delete user." }, { status: 500 });
  }
}
