import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  await ensureSeeded();
  const registrations = await prisma.tournamentRegistration.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json({ registrations });
}

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const { teamName, captainName, phone, format, tournamentName } = await req.json();

    if (!teamName || !captainName || !phone || !format || !tournamentName) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const registration = await prisma.tournamentRegistration.create({
      data: {
        teamName: String(teamName).trim(),
        captainName: String(captainName).trim(),
        phone: String(phone).trim(),
        format: format === "7v7" ? "7v7" : "5v5",
        tournamentName: String(tournamentName).trim(),
      },
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Tournament reg error:", err);
    return NextResponse.json({ error: "Failed to register team." }, { status: 500 });
  }
}
