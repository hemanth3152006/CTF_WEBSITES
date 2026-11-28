import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });
    }

    const tickets = await prisma.supportTicket.findMany({
      include: {
        team: { select: { name: true } },
        createdBy: { select: { username: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Admin support ticket list error:", error);
    return NextResponse.json({ error: "Failed to load support tickets." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: "Access denied. Admin role required." }, { status: 403 });
    }

    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const status = body.status;
    const adminReply = typeof body.adminReply === "string" ? body.adminReply.trim() : undefined;
    if (!id || !["OPEN", "IN_PROGRESS", "RESOLVED"].includes(status)) {
      return NextResponse.json({ error: "Ticket id and a valid status are required." }, { status: 400 });
    }
    if (adminReply !== undefined && adminReply.length > 2000) {
      return NextResponse.json({ error: "Reply is too long." }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.update({
      where: { id },
      data: {
        status,
        ...(adminReply !== undefined ? { adminReply: adminReply || null } : {}),
        resolvedAt: status === "RESOLVED" ? new Date() : null,
      },
      include: {
        team: { select: { name: true } },
        createdBy: { select: { username: true } },
      },
    });
    return NextResponse.json({ ticket });
  } catch (error) {
    console.error("Admin support ticket update error:", error);
    return NextResponse.json({ error: "Failed to update support ticket." }, { status: 500 });
  }
}
