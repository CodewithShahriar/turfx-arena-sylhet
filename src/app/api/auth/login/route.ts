import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const { identifier, password } = await req.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/Phone and password are required." },
        { status: 400 }
      );
    }

    const cleanId = String(identifier).trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: cleanId }, { phone: String(identifier).trim() }] },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const session = {
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: (user.role === "ADMIN" ? "ADMIN" : "PLAYER") as "ADMIN" | "PLAYER",
    };
    await setSessionCookie(session);

    return NextResponse.json({ user: session });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
