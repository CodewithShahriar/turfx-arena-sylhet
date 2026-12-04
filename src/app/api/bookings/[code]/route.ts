import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  await ensureSeeded();
  const { code } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { bookingCode: code.toUpperCase() },
    include: {
      field: true,
      rsvps: { orderBy: { createdAt: "asc" } },
      user: { select: { name: true, phone: true } },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }

  return NextResponse.json({ booking });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    await ensureSeeded();
    const { code } = await context.params;
    const { playerName, status = "IN", action } = await req.json();

    const booking = await prisma.booking.findUnique({
      where: { bookingCode: code.toUpperCase() },
    });
    if (!booking || booking.status !== "CONFIRMED") {
      return NextResponse.json({ error: "Active booking not found." }, { status: 404 });
    }

    if (action === "ACCEPT_OPPONENT") {
      if (!booking.lookingForOpponent) {
        return NextResponse.json(
          { error: "This squad already has an opponent." },
          { status: 409 }
        );
      }
      const updated = await prisma.booking.update({
        where: { id: booking.id },
        data: {
          lookingForOpponent: false,
          rsvps: {
            create: {
              playerName: `${String(playerName || "Challenger FC").trim()} (Opponent)`,
              status: "IN",
            },
          },
        },
        include: { field: true, rsvps: true },
      });
      return NextResponse.json({ booking: updated });
    }

    if (!playerName || String(playerName).trim().length < 2) {
      return NextResponse.json({ error: "Enter your name." }, { status: 400 });
    }

    await prisma.squadRsvp.create({
      data: {
        bookingId: booking.id,
        playerName: String(playerName).trim(),
        status: status === "OUT" ? "OUT" : "IN",
      },
    });

    const updated = await prisma.booking.findUnique({
      where: { id: booking.id },
      include: {
        field: true,
        rsvps: { orderBy: { createdAt: "asc" } },
        user: { select: { name: true, phone: true } },
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    console.error("RSVP error:", err);
    return NextResponse.json({ error: "Failed to update squad." }, { status: 500 });
  }
}

export async function PATCH(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { bookingCode: code.toUpperCase() },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (booking.userId !== user.userId && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: "CANCELLED",
      activeSlotKey: null,
    },
    include: { field: true, rsvps: true },
  });

  return NextResponse.json({ booking: updated });
}
