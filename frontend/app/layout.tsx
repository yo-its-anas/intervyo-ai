import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: "IntervyoAI - AI-Powered Real-Time Interview Intelligence",
  description:
    "Speak Smarter. Structure Better. Get Hired Faster. IntervyoAI analyzes your spoken answers in real time — detecting filler words, measuring speaking pace, evaluating STAR structure, and scoring clarity, confidence, and persuasiveness.",
  keywords: [
    "AI interview coach",
    "mock interview",
    "interview preparation",
    "STAR method",
    "speech analysis",
    "interview practice",
    "job interview",
    "career coaching",
  ],
  authors: [{ name: "IntervyoAI Team" }],
  openGraph: {
    title: "IntervyoAI - AI-Powered Real-Time Interview Intelligence",
    description:
      "Speak Smarter. Structure Better. Get Hired Faster. Your AI Copilot for High-Stakes Interviews.",
    type: "website",
    locale: "en_US",
    siteName: "IntervyoAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "IntervyoAI - AI Interview Coach",
    description:
      "Perform Like a Top 1% Candidate. Your AI Copilot for High-Stakes Interviews.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0a0a0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-background min-h-screen`}
      >
        {/* Background effects */}
        <div className="fixed inset-0 bg-grid opacity-50 pointer-events-none" />
        <div className="fixed inset-0 bg-radial-gradient pointer-events-none" />
        
        {/* Main content */}
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
