import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (!user.teamId) {
      return NextResponse.json({ tickets: [] });
    }

    const tickets = await prisma.supportTicket.findMany({
      where: { teamId: user.teamId },
      include: {
        createdBy: { select: { username: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Support ticket list error:", error);
    return NextResponse.json({ error: "Failed to load support tickets." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (!user.teamId) {
      return NextResponse.json({ error: "Join a team before raising a support ticket." }, { status: 400 });
    }

    const body = await req.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!subject || !message) {
      return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });
    }
    if (subject.length > 120 || message.length > 2000) {
      return NextResponse.json({ error: "Subject or message is too long." }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        teamId: user.teamId,
        createdById: user.id,
        subject,
        message,
      },
      include: { createdBy: { select: { username: true } } },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("Support ticket creation error:", error);
    return NextResponse.json({ error: "Failed to raise support ticket." }, { status: 500 });
  }
}
