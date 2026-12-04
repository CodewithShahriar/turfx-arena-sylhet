import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { executeBkashMerchantPayment } from "@/lib/payments/bkash";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const { bookingCode, action = "CONFIRM", walletNumber, manualTrxId } = await req.json();

    const booking = await prisma.booking.findUnique({
      where: { bookingCode: String(bookingCode).toUpperCase() },
      include: { field: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (action === "CANCEL") {
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: "CANCELLED",
          paymentStatus: "FAILED",
          activeSlotKey: null,
        },
      });
      return NextResponse.json({ cancelled: true });
    }

    let trxID = "";
    let isManual = false;
    if (manualTrxId && String(manualTrxId).trim().length >= 5) {
      trxID = String(manualTrxId).trim().toUpperCase();
      isManual = true;
    } else if (booking.paymentMethod === "BKASH") {
      const exec = await executeBkashMerchantPayment(
        booking.gatewayRef || `BKASH-DEMO-${booking.bookingCode}`
      );
      trxID = exec.trxID;
    } else if (booking.paymentMethod === "CARD") {
      trxID = `CRD${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    } else {
      trxID = `NG${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    }

    const isFull = booking.advancePaidBdt >= booking.totalPriceBdt;
    const wasPending = booking.paymentStatus === "PENDING";
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: isManual ? "PENDING_VERIFY" : isFull ? "PAID" : "PARTIAL",
        transactionId: trxID,
        gatewayRef: walletNumber
          ? `${booking.gatewayRef || booking.paymentMethod}:${walletNumber}`
          : booking.gatewayRef,
      },
      include: { field: true },
    });

    if (wasPending) {
      await prisma.user.update({
        where: { id: booking.userId },
        data: { loyaltyPoints: { increment: 100 } },
      });
    }

    return NextResponse.json({ booking: updated, trxID });
  } catch (err) {
    console.error("Payment callback error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  await ensureSeeded();
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code") || "";
  const status = searchParams.get("status") || "success";
  const paymentID = searchParams.get("paymentID");

  const booking = await prisma.booking.findUnique({
    where: { bookingCode: code.toUpperCase() },
  });

  if (!booking) {
    return NextResponse.redirect(`${origin}/book`);
  }

  if (status === "cancel" || status === "failure") {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED", paymentStatus: "FAILED", activeSlotKey: null },
    });
    return NextResponse.redirect(`${origin}/book?payment=cancelled`);
  }

  try {
    let trxID =
      booking.paymentMethod === "CARD"
        ? `CRD${Math.random().toString(36).substring(2, 10).toUpperCase()}`
        : `NG${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    if (booking.paymentMethod === "BKASH" && paymentID) {
      const exec = await executeBkashMerchantPayment(paymentID);
      trxID = exec.trxID;
    }

    const isFull = booking.advancePaidBdt >= booking.totalPriceBdt;
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: isFull ? "PAID" : "PARTIAL",
        transactionId: trxID,
      },
    });
  } catch {
    return NextResponse.redirect(`${origin}/book?payment=failed`);
  }

  return NextResponse.redirect(`${origin}/match/${booking.bookingCode}?paid=1`);
}
