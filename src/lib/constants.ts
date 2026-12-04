export interface AnglePhoto {
  id: string;
  label: string;
  camera: string;
  field: "Field 1 (5v5)" | "Field 2 (7v7)" | "Arena Lounge";
  fieldKey: "5v5" | "7v7";
  image: string;
  description: string;
  hotspot: { x: number; y: number };
}

export const FIELD1_ANGLES: AnglePhoto[] = [
  {
    id: "f1-corner",
    label: "Corner Flag Cage View",
    camera: "CAM 01 • FIELD 1 (5v5)",
    field: "Field 1 (5v5)",
    fieldKey: "5v5",
    image: "/images/field-1-5v5.jpg",
    description:
      "Low corner-flag perspective of Arena Alpha (5v5) highlighting crisp FIFA markings, rebound netting, and anti-glare LED floodlights.",
    hotspot: { x: 20, y: 76 },
  },
  {
    id: "f1-topdown",
    label: "Aerial 5v5 Tactical View",
    camera: "CAM 02 • FIELD 1 OVERHEAD",
    field: "Field 1 (5v5)",
    fieldKey: "5v5",
    image: "/images/angle-topdown.jpg",
    description:
      "Overhead view of Arena Alpha showing exact 100ft × 65ft pitch geometry, center circle, and high-clearance indoor roof.",
    hotspot: { x: 50, y: 28 },
  },
  {
    id: "f1-goal",
    label: "5v5 Goalpost Cam",
    camera: "CAM 03 • FIELD 1 GOAL",
    field: "Field 1 (5v5)",
    fieldKey: "5v5",
    image: "/images/angle-goalpost.jpg",
    description:
      "Keeper's-eye angle from behind the net looking across Arena Alpha's 50mm diamond turf under night floodlights.",
    hotspot: { x: 84, y: 50 },
  },
  {
    id: "f1-lounge",
    label: "Players Lounge & Dugout",
    camera: "CAM 04 • FIELD 1 LOUNGE",
    field: "Arena Lounge",
    fieldKey: "5v5",
    image: "/images/angle-lounge.jpg",
    description:
      "Air-conditioned glass viewing lounge and hydration bar right beside Field 1 for waiting squads.",
    hotspot: { x: 50, y: 82 },
  },
];

export const FIELD2_ANGLES: AnglePhoto[] = [
  {
    id: "f2-broadcast",
    label: "Broadcast Sideline View",
    camera: "CAM 01 • FIELD 2 (7v7)",
    field: "Field 2 (7v7)",
    fieldKey: "7v7",
    image: "/images/field-2-7v7.jpg",
    description:
      "Elevated broadcast angle of Arena Beta (7v7) showing full 145ft × 85ft touchlines, padded dugouts, and 55mm shock-pad turf.",
    hotspot: { x: 52, y: 22 },
  },
  {
    id: "f2-goalpost",
    label: "Behind The 7v7 Net",
    camera: "CAM 02 • FIELD 2 GOALPOST",
    field: "Field 2 (7v7)",
    fieldKey: "7v7",
    image: "/images/angle-goalpost.jpg",
    description:
      "Dramatic low-angle view from behind the 7v7 goalpost net looking down the illuminated championship pitch.",
    hotspot: { x: 86, y: 52 },
  },
  {
    id: "f2-topdown",
    label: "Aerial 7v7 Tactical View",
    camera: "CAM 03 • FIELD 2 OVERHEAD",
    field: "Field 2 (7v7)",
    fieldKey: "7v7",
    image: "/images/angle-topdown.jpg",
    description:
      "Full overhead tactical perspective of Arena Beta's penalty boxes, wide wings, and broadcast LED floodlight grid.",
    hotspot: { x: 26, y: 42 },
  },
  {
    id: "f2-lounge",
    label: "VIP Glass Dugout & Bar",
    camera: "CAM 04 • FIELD 2 DUGOUT",
    field: "Arena Lounge",
    fieldKey: "7v7",
    image: "/images/angle-lounge.jpg",
    description:
      "Glass-walled VIP team dugout and chilled hydration bar overlooking Arena Beta (7v7).",
    hotspot: { x: 64, y: 80 },
  },
];

export const ARENA_ANGLES: AnglePhoto[] = [
  ...FIELD1_ANGLES.slice(0, 2),
  ...FIELD2_ANGLES.slice(0, 2),
  FIELD2_ANGLES[3],
];

export const SLOT_HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6 AM to 11 PM (6..23)

export function formatHourLabel(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const nextHour = (hour + 1) % 24;
  const nextPeriod = nextHour >= 12 ? "PM" : "AM";
  const nextH12 = nextHour % 12 === 0 ? 12 : nextHour % 12;
  return `${h12}:00 ${period} – ${nextH12}:00 ${nextPeriod}`;
}

export function isPeakHour(hour: number): boolean {
  return hour >= 17 && hour <= 22; // 5 PM - 11 PM prime time
}

export function isHappyHour(hour: number): boolean {
  return hour >= 10 && hour <= 15; // 10 AM - 4 PM student/off-peak
}

export interface AddonOption {
  id: string;
  name: string;
  priceBdt: number;
  tag: string;
}

export const BOOKING_ADDONS: AddonOption[] = [
  { id: "ball", name: "Pro Match Ball", priceBdt: 150, tag: "FIFA Pro" },
  { id: "bibs", name: "10x Neon Bibs", priceBdt: 200, tag: "Sanitized" },
  { id: "water", name: "Chilled Hydration Pack (12x)", priceBdt: 300, tag: "Electrolytes" },
  { id: "referee", name: "Certified Referee", priceBdt: 600, tag: "60 Min" },
  { id: "gopro", name: "GoPro Highlight Reel", priceBdt: 800, tag: "4K Clips" },
];
