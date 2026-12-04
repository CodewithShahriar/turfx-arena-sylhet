import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { BOOKING_ADDONS, isHappyHour, isPeakHour } from "@/lib/constants";
import { createBkashMerchantPayment } from "@/lib/payments/bkash";
import { createNagadMerchantPayment } from "@/lib/payments/nagad";
import { createSslcommerzCardPayment } from "@/lib/payments/sslcommerz";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to proceed with payment." },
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
      useLoyaltyDiscount = false,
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

    const activeSlotKey = `${fieldId}_${date}_${hour}`;
    const alreadyBooked = await prisma.booking.findUnique({
      where: { activeSlotKey },
    });
    if (alreadyBooked) {
      return NextResponse.json(
        { error: "This pitch slot was just booked by another squad!" },
        { status: 409 }
      );
    }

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

    let loyaltyDiscount = 0;
    if (useLoyaltyDiscount) {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.userId },
        select: { loyaltyPoints: true },
      });
      if ((dbUser?.loyaltyPoints || 0) >= 200) {
        loyaltyDiscount = 200;
        await prisma.user.update({
          where: { id: user.userId },
          data: { loyaltyPoints: { decrement: 200 } },
        });
      }
    }

    const totalPriceBdt = Math.max(500, pitchPrice + addonsTotal - loyaltyDiscount);
    const advancePaidBdt = payFull
      ? totalPriceBdt
      : Math.round((totalPriceBdt * 0.3) / 50) * 50;

    const bookingCode = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
    const origin = new URL(req.url).origin;
    const callbackUrl = `${origin}/api/payments/callback?code=${bookingCode}&gateway=${paymentMethod}`;

    let gatewayRef: string | null = null;
    let redirectUrl: string | null = `/pay/${bookingCode}?gateway=${paymentMethod}`;
    let paymentStatus = "PENDING";
    let transactionId: string | null = null;

    if (paymentMethod === "BKASH") {
      const res = await createBkashMerchantPayment({
        amountBdt: advancePaidBdt,
        bookingCode,
        callbackUrl,
      });
      gatewayRef = res.paymentID;
      redirectUrl = res.redirectUrl;
    } else if (paymentMethod === "NAGAD") {
      const res = await createNagadMerchantPayment({
        amountBdt: advancePaidBdt,
        bookingCode,
        callbackUrl,
      });
      gatewayRef = res.orderId;
      redirectUrl = res.redirectUrl;
    } else {
      const res = await createSslcommerzCardPayment({
        amountBdt: advancePaidBdt,
        bookingCode,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: user.phone,
        successUrl: `${origin}/api/payments/callback?code=${bookingCode}&gateway=CARD&status=success`,
        failUrl: `${origin}/api/payments/callback?code=${bookingCode}&gateway=CARD&status=failure`,
        cancelUrl: `${origin}/api/payments/callback?code=${bookingCode}&gateway=CARD&status=cancel`,
      });
      gatewayRef = res.sessionKey;
      redirectUrl = res.redirectUrl;
    }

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
        paymentStatus,
        transactionId,
        gatewayRef,
        status: "CONFIRMED",
        addonsJson: JSON.stringify(selectedAddonNames),
        lookingForOpponent: false,
        teamName: teamName ? String(teamName).trim() : `${user.name}'s Squad`,
        squadCount: Math.max(2, Math.min(22, Number(squadCount) || 10)),
        rsvps: {
          create: [{ playerName: user.name, status: "IN" }],
        },
      },
      include: { field: true, rsvps: true },
    });

    return NextResponse.json(
      { booking, redirectUrl, gatewayRef },
      { status: 201 }
    );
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
    console.error("Payment initiate error:", err);
    return NextResponse.json(
      { error: "Could not initiate merchant payment." },
      { status: 500 }
    );
  }
}
