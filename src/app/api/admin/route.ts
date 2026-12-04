import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const [fields, bookings, blockedSlots, tournaments] = await Promise.all([
    prisma.field.findMany({ orderBy: { format: "asc" } }),
    prisma.booking.findMany({
      include: {
        field: true,
        user: { select: { name: true, email: true, phone: true } },
      },
      orderBy: [{ date: "desc" }, { hour: "asc" }],
    }),
    prisma.blockedSlot.findMany({
      include: { field: true },
      orderBy: [{ date: "asc" }, { hour: "asc" }],
    }),
    prisma.tournamentRegistration.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalRevenueBdt = confirmedBookings.reduce((sum, b) => sum + b.totalPriceBdt, 0);
  const advanceCollectedBdt = confirmedBookings.reduce(
    (sum, b) => sum + b.advancePaidBdt,
    0
  );

  return NextResponse.json({
    stats: {
      totalConfirmed: confirmedBookings.length,
      totalRevenueBdt,
      advanceCollectedBdt,
      field1Count: confirmedBookings.filter((b) => b.field.format === "5v5").length,
      field2Count: confirmedBookings.filter((b) => b.field.format === "7v7").length,
    },
    fields,
    bookings,
    blockedSlots,
    tournaments,
  });
}

export async function POST(req: Request) {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await req.json();
  const { action } = body;

  if (action === "BLOCK_SLOT") {
    const { fieldId, date, hour, reason = "Maintenance" } = body;
    const blocked = await prisma.blockedSlot.upsert({
      where: { fieldId_date_hour: { fieldId, date, hour: Number(hour) } },
      update: { reason: String(reason) },
      create: { fieldId, date, hour: Number(hour), reason: String(reason) },
    });
    return NextResponse.json({ blocked });
  }

  if (action === "UNBLOCK_SLOT") {
    const { id } = body;
    await prisma.blockedSlot.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  if (action === "MARK_PAID") {
    const { bookingId } = body;
    const b = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { paymentStatus: "PAID", advancePaidBdt: b.totalPriceBdt },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "VERIFY_PAYMENT") {
    const { bookingId } = body;
    const b = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const isFull = b.advancePaidBdt >= b.totalPriceBdt;
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { paymentStatus: isFull ? "PAID" : "PARTIAL" },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "CANCEL_BOOKING") {
    const { bookingId } = body;
    const b = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED", activeSlotKey: null },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "APPROVE_TOURNAMENT") {
    const { id } = body;
    const updated = await prisma.tournamentRegistration.update({
      where: { id },
      data: { status: "APPROVED" },
    });
    return NextResponse.json({ registration: updated });
  }

  if (action === "REJECT_TOURNAMENT") {
    const { id } = body;
    const updated = await prisma.tournamentRegistration.update({
      where: { id },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ registration: updated });
  }

  if (action === "DELETE_TOURNAMENT") {
    const { id } = body;
    await prisma.tournamentRegistration.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
