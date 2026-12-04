import { Suspense } from "react";
import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { AuthProvider } from "@/components/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TurfX Arena Sylhet | Dual-Pitch Indoor Football Booking",
  description:
    "Book Field 1 (5v5) or Field 2 (7v7) at TurfX Arena Sylhet (Aided School Road, Zindabazar). Real-time dual-pitch slot locking, multi-angle stadium views, and bKash/Nagad/Card checkout.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#070B09] text-[#F4F7F5]">
        <SmoothScrollProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="flex-1 overflow-x-hidden pt-24">{children}</main>
            <Footer />
          </AuthProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
