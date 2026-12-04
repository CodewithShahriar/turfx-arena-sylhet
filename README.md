<div align="center">

# TurfX Arena — Sylhet

**Dual-Pitch Indoor Turf Football Booking & Management Platform**  
*Aided School Road, Zindabazar, Sylhet • Open Daily 6:00 AM – 12:00 AM*

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-0055FF?style=for-the-badge&logo=framer&logoColor=white)

</div>

---

## Preview

### Editorial Floodlight Hero & Quick-Access Dock
![TurfX Arena Home Hero](docs/screenshots/home-hero.png)

### Real-Time Dual-Pitch Slot Booking Engine (30-Day Calendar)
![Dual-Pitch Booking Engine](docs/screenshots/booking-engine.png)

### Dual-Pitch Comparison & Multi-Angle Camera Explorer
![Pitches and Camera Angles](docs/screenshots/pitches-angles.png)

---

## Key Features

- **Two Independent Indoor Pitches:**
  - **Field 1 — Arena Alpha (`5v5`):** `100ft × 65ft` FIFA Quality Pro 50mm diamond turf.
  - **Field 2 — Arena Beta (`7v7`):** `145ft × 85ft` FIFA Quality Pro 55mm shock-pad turf with glass dugouts.
  - Atomic database slot locking (`activeSlotKey`) prevents double-booking on either pitch.
- **Interactive 4-Angle Camera Radar:**
  - Dedicated camera switcher for **Field 1 (5v5)** and **Field 2 (7v7)** with clickable tactical pitch hotspots.
- **30-Day Live Booking & Dynamic Pricing:**
  - Full-month scrollable date selector with **Happy Hour (`-20%`, 10 AM – 4 PM)** and **Prime Night (`5 PM – 11 PM`)** pricing in BDT (`৳`).
  - Optional match add-ons (Pro Match Ball, 10x Neon Bibs, Hydration Pack, Certified Referee, GoPro Highlight Reel).
- **Bangladesh Merchant Payment Gateways:**
  - **bKash Merchant Checkout** (Tokenized Checkout API + Interactive Instant/TrxID Gateway).
  - **Nagad Merchant Checkout** (RSA-SHA256 Checkout API + Interactive Instant/TrxID Gateway).
  - **Card 3D-Secure Gateway** (SSLCommerz + Live Visa/Mastercard/AMEX preview & 3DS OTP).
  - Supports **30% Advance Lock** (pay remaining at venue) or **100% Full Payment**.
- **QR Gate Pass & Squad Split-Bill:**
  - Every confirmed booking generates a scannable QR Gate Pass (`/match/[code]`) and per-player cost breakdown (`৳/player`).
- **Role-Aware Experience (Guest / Player / Admin):**
  - **Player Club:** Loyalty points (`+100 PTS/match`), upcoming kick-off card, QR passes, and self-cancellation.
  - **Admin Console (`/admin` & `/book`):** Click any booked slot directly on `/book` to inspect booker details, verify TrxIDs, mark full paid, or cancel & re-open slots; block/unblock maintenance hours; approve/reject/delete tournament teams.
- **Tournaments & Contact Pages:**
  - Dedicated `/tournaments` registration portal and `/contact` page with Zindabazar, Sylhet Google Maps embed.

---

## Tech Stack & Tools Used

| Category | Technologies |
| :--- | :--- |
| **Frontend & UI** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| **Animations & UX** | Framer Motion, Lenis Smooth Scroll, Lucide React Icons |
| **Backend & Database** | Next.js Route Handlers, Prisma ORM, SQLite |
| **Authentication & Security** | HTTP-only JWT (`jose`), `bcryptjs` Password Hashing |
| **Payment Gateways** | bKash Tokenized Checkout API, Nagad Merchant API (RSA-SHA256), SSLCommerz 3D-Secure Card API |
| **Passes & Utilities** | `qrcode.react` (Digital QR Gate Passes) |

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Push database schema & generate Prisma client:**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser. The database automatically seeds both pitches, sample bookings, and demo accounts on first request.

---

## Demo Accounts

| **Role** | **Email** | **Password** |
| :--- | :--- | :--- |
| **Player** | `rafi@turfx.bd` | `player123` |
| **Admin** | `admin@turfx.bd` | `admin123` |
