import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import {
  SLOT_HOURS,
  formatHourLabel,
  isHappyHour,
  isPeakHour,
} from "@/lib/constants";

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getSessionUser();
  const isAdmin = user?.role === "ADMIN";

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const [fields, bookings, blocked] = await Promise.all([
    prisma.field.findMany({ where: { isActive: true }, orderBy: { format: "asc" } }),
    prisma.booking.findMany({
      where: { date, status: "CONFIRMED" },
      select: {
        id: true,
        fieldId: true,
        hour: true,
        teamName: true,
        bookingCode: true,
        totalPriceBdt: true,
        advancePaidBdt: true,
        paymentMethod: true,
        paymentStatus: true,
        transactionId: true,
        user: isAdmin ? { select: { name: true, phone: true, email: true } } : false,
      },
    }),
    prisma.blockedSlot.findMany({
      where: { date },
      select: { id: true, fieldId: true, hour: true, reason: true },
    }),
  ]);

  const fieldSchedules = fields.map((field) => {
    const slots = SLOT_HOURS.map((hour) => {
      const booking = bookings.find((b) => b.fieldId === field.id && b.hour === hour);
      const block = blocked.find((bl) => bl.fieldId === field.id && bl.hour === hour);
      const peak = isPeakHour(hour);
      const happy = isHappyHour(hour);

      let priceBdt = peak ? field.peakPriceBdt : field.basePriceBdt;
      if (happy) {
        priceBdt = Math.round((field.basePriceBdt * 0.8) / 50) * 50; // 20% off-peak discount
      }

      return {
        hour,
        label: formatHourLabel(hour),
        priceBdt,
        tier: peak ? "PEAK" : happy ? "HAPPY_HOUR" : "STANDARD",
        status: block ? "BLOCKED" : booking ? "BOOKED" : "AVAILABLE",
        blockId: isAdmin ? block?.id || null : null,
        blockReason: block?.reason || null,
        adminBooking:
          isAdmin && booking
            ? {
                id: booking.id,
                bookingCode: booking.bookingCode,
                teamName: booking.teamName,
                totalPriceBdt: booking.totalPriceBdt,
                advancePaidBdt: booking.advancePaidBdt,
                paymentMethod: booking.paymentMethod,
                paymentStatus: booking.paymentStatus,
                transactionId: booking.transactionId,
                user: booking.user,
              }
            : null,
      };
    });

    return {
      field,
      availableCount: slots.filter((s) => s.status === "AVAILABLE").length,
      slots,
    };
  });

  return NextResponse.json({ date, schedules: fieldSchedules });
}
