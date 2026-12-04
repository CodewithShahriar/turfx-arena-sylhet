import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { BOOKING_ADDONS, isHappyHour, isPeakHour } from "@/lib/constants";

export async function GET(req: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(req.url);
  const opponentsOnly = searchParams.get("opponents") === "true";

  if (opponentsOnly) {
    const today = new Date().toISOString().slice(0, 10);
    const openMatches = await prisma.booking.findMany({
      where: {
        status: "CONFIRMED",
        lookingForOpponent: true,
        date: { gte: today },
      },
      include: { field: true, rsvps: true },
      orderBy: [{ date: "asc" }, { hour: "asc" }],
    });
    return NextResponse.json({ matches: openMatches });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: user.userId },
    include: { field: true, rsvps: true },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to book a slot." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      fieldId,
      date,
      hour,
      paymentMethod = "BKASH",
      payFull = false,
      addons = [],
      teamName = "",
      squadCount = 10,
      lookingForOpponent = false,
    } = body;

    if (!fieldId || !date || typeof hour !== "number" || hour < 6 || hour > 23) {
      return NextResponse.json({ error: "Invalid booking details." }, { status: 400 });
    }

    const field = await prisma.field.findUnique({ where: { id: fieldId } });
    if (!field || !field.isActive) {
      return NextResponse.json({ error: "Selected pitch not found." }, { status: 404 });
    }

    const blocked = await prisma.blockedSlot.findUnique({
      where: { fieldId_date_hour: { fieldId, date, hour } },
    });
    if (blocked) {
      return NextResponse.json(
        { error: `This slot is blocked: ${blocked.reason}` },
        { status: 409 }
      );
    }

    // Calculate authoritative server-side price
    let pitchPrice = isPeakHour(hour) ? field.peakPriceBdt : field.basePriceBdt;
    if (isHappyHour(hour)) {
      pitchPrice = Math.round((field.basePriceBdt * 0.8) / 50) * 50;
    }

    const selectedAddonNames: string[] = [];
    let addonsTotal = 0;
    if (Array.isArray(addons)) {
      for (const id of addons) {
        const found = BOOKING_ADDONS.find((a) => a.id === id);
        if (found) {
          selectedAddonNames.push(found.name);
          addonsTotal += found.priceBdt;
        }
      }
    }

    const totalPriceBdt = pitchPrice + addonsTotal;
    const advancePaidBdt = payFull
      ? totalPriceBdt
      : Math.round((totalPriceBdt * 0.3) / 50) * 50;

    const bookingCode = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
    const activeSlotKey = `${fieldId}_${date}_${hour}`;

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        activeSlotKey,
        userId: user.userId,
        fieldId,
        date,
        hour,
        totalPriceBdt,
        advancePaidBdt,
        paymentMethod: String(paymentMethod),
        paymentStatus: payFull ? "PAID" : "PARTIAL",
        status: "CONFIRMED",
        addonsJson: JSON.stringify(selectedAddonNames),
        lookingForOpponent: Boolean(lookingForOpponent),
        teamName: teamName ? String(teamName).trim() : `${user.name}'s Squad`,
        squadCount: Math.max(2, Math.min(22, Number(squadCount) || 10)),
        rsvps: {
          create: [{ playerName: user.name, status: "IN" }],
        },
      },
      include: { field: true, rsvps: true },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This pitch slot was just booked by another squad!" },
        { status: 409 }
      );
    }
    console.error("Create booking error:", err);
    return NextResponse.json({ error: "Could not complete booking." }, { status: 500 });
  }
}
