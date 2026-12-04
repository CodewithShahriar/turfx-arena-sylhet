import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await ensureSeeded();
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { loyaltyPoints: true },
  });
  return NextResponse.json({
    user: {
      ...session,
      loyaltyPoints: dbUser?.loyaltyPoints ?? 0,
    },
  });
}
