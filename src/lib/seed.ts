import { prisma } from "./prisma";
import { hashPassword } from "./auth";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  const fieldCount = await prisma.field.count();
  let field1 = await prisma.field.findUnique({ where: { slug: "field-1-alpha" } });
  let field2 = await prisma.field.findUnique({ where: { slug: "field-2-beta" } });

  if (fieldCount === 0) {
    field1 = await prisma.field.create({
      data: {
        slug: "field-1-alpha",
        name: "Arena Alpha",
        format: "5v5",
        dimensions: "100ft × 65ft",
        surface: "FIFA Quality Pro 50mm Diamond Turf",
        basePriceBdt: 2200,
        peakPriceBdt: 3000,
        description:
          "Fast-paced 5v5 indoor cage pitch engineered for high-intensity futsal-style football, quick passing, and non-stop action under anti-glare LED floodlights.",
        heroImage: "/images/field-1-5v5.jpg",
      },
    });

    field2 = await prisma.field.create({
      data: {
        slug: "field-2-beta",
        name: "Arena Beta",
        format: "7v7",
        dimensions: "145ft × 85ft",
        surface: "FIFA Quality Pro 55mm Shock-Pad Turf",
        basePriceBdt: 3200,
        peakPriceBdt: 4500,
        description:
          "Full-width 7v7 championship indoor pitch with pro-grade shock absorption, glass-walled player dugouts, and broadcast-ready floodlight illumination.",
        heroImage: "/images/field-2-7v7.jpg",
      },
    });

    const adminHash = await hashPassword("admin123");
    const playerHash = await hashPassword("player123");

    await prisma.user.create({
      data: {
        name: "TurfX Manager",
        email: "admin@turfx.bd",
        phone: "01700000001",
        passwordHash: adminHash,
        role: "ADMIN",
      },
    });

    await prisma.user.create({
      data: {
        name: "Rafi Ahmed",
        email: "rafi@turfx.bd",
        phone: "01711223344",
        passwordHash: playerHash,
        role: "PLAYER",
      },
    });
  }

  const existingBookings = await prisma.booking.count();
  if (existingBookings > 2 || !field1 || !field2) return;

  const player = await prisma.user.findFirst({ where: { role: "PLAYER" } });
  if (!player) return;

  const dayStr = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  const sampleSlots = [
    { field: field1, offset: 0, hour: 18, code: "TX-5011", method: "BKASH", trx: "BK9X2M4P1A", team: "Gulshan Flyers" },
    { field: field1, offset: 0, hour: 20, code: "TX-5018", method: "NAGAD", trx: "NG4L8Q2W9Z", team: "Dhanmondi 5s" },
    { field: field1, offset: 0, hour: 21, code: "TX-5024", method: "BKASH", trx: "BK3T7R9K2M", team: "Mirpur Ballers" },
    { field: field2, offset: 0, hour: 19, code: "TX-7031", method: "BKASH", trx: "BK6P1N8V4C", team: "Uttara Royals" },
    { field: field2, offset: 0, hour: 21, code: "TX-7049", method: "NAGAD", trx: "NG2W5M7X3J", team: "Bashundhara XI" },
    { field: field1, offset: 1, hour: 19, code: "TX-5102", method: "BKASH", trx: "BK1Q9Z4L6P", team: "Tejgaon Titans" },
    { field: field1, offset: 1, hour: 20, code: "TX-5109", method: "NAGAD", trx: "NG8H3K5D2S", team: "Mohakhali FC" },
    { field: field2, offset: 1, hour: 20, code: "TX-7115", method: "BKASH", trx: "BK4V7B2N9M", team: "Corporate Stars" },
    { field: field1, offset: 2, hour: 18, code: "TX-5204", method: "BKASH", trx: "BK5C8X1Z3Q", team: "Baridhara Five" },
    { field: field2, offset: 2, hour: 19, code: "TX-7218", method: "NAGAD", trx: "NG9D2F6G4H", team: "Dhaka Legends" },
    { field: field1, offset: 3, hour: 21, code: "TX-5307", method: "BKASH", trx: "BK7J4K8L1M", team: "Night Owls FC" },
    { field: field2, offset: 4, hour: 20, code: "TX-7412", method: "NAGAD", trx: "NG3P6R9T2W", team: "Weekend Warriors" },
  ];

  for (const s of sampleSlots) {
    const date = dayStr(s.offset);
    const activeSlotKey = `${s.field.id}_${date}_${s.hour}`;
    const exists = await prisma.booking.findUnique({ where: { activeSlotKey } });
    if (exists) continue;

    const price = s.hour >= 17 && s.hour <= 22 ? s.field.peakPriceBdt : s.field.basePriceBdt;
    await prisma.booking.create({
      data: {
        bookingCode: s.code,
        activeSlotKey,
        userId: player.id,
        fieldId: s.field.id,
        date,
        hour: s.hour,
        totalPriceBdt: price,
        advancePaidBdt: Math.round((price * 0.3) / 50) * 50,
        paymentMethod: s.method,
        paymentStatus: "PARTIAL",
        transactionId: s.trx,
        status: "CONFIRMED",
        teamName: s.team,
        squadCount: s.field.format === "5v5" ? 10 : 14,
        rsvps: {
          create: [{ playerName: player.name, status: "IN" }],
        },
      },
    });
  }

  // Seed a couple of maintenance-locked slots
  const lock1Date = dayStr(0);
  const lock2Date = dayStr(1);
  await prisma.blockedSlot.upsert({
    where: { fieldId_date_hour: { fieldId: field1.id, date: lock1Date, hour: 13 } },
    update: {},
    create: { fieldId: field1.id, date: lock1Date, hour: 13, reason: "Turf Brushing" },
  });
  await prisma.blockedSlot.upsert({
    where: { fieldId_date_hour: { fieldId: field2.id, date: lock2Date, hour: 14 } },
    update: {},
    create: { fieldId: field2.id, date: lock2Date, hour: 14, reason: "LED Maintenance" },
  });
}
