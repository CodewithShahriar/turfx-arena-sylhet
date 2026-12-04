import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  await ensureSeeded();
  const fields = await prisma.field.findMany({
    where: { isActive: true },
    orderBy: { format: "asc" },
  });
  return NextResponse.json({ fields });
}
