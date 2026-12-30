import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalBroadcastBanner from "@/components/GlobalBroadcastBanner";
import GlobalLazyOverlays from "@/components/GlobalLazyOverlays";
import PWAClientInitializer from "@/components/PWAClientInitializer";
import TacticalRateLimitToast from "@/components/TacticalRateLimitToast";
import RealtimePresenceTracker from "@/components/RealtimePresenceTracker";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const viewport: Viewport = {
  themeColor: "#D8A63A",
  width: "device-width",
  initialScale: 1,
};

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://whynotupsc.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "WHYNOTUPSC | Free UPSC CSE Preparation OS",
    template: "%s | WHYNOTUPSC",
  },
  description:
    "Every aspirant can dream of UPSC. The real question is — WHY NOT YOU? Practice 2,200+ Prelims PYQs, track syllabus mastery, revise daily, and prepare smarter for free.",
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    url: APP_URL,
    siteName: "WHYNOTUPSC",
    title: "WHYNOTUPSC | Free UPSC CSE Preparation OS",
    description:
      "Complete zero-cost UPSC Civil Services preparation platform: 2,200+ Prelims PYQs, syllabus tracker, current affairs, spaced repetition, and Telegram daily coach.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "WHYNOTUPSC" }],
  },
  twitter: {
    card: "summary",
    title: "WHYNOTUPSC | Free UPSC CSE Preparation OS",
    description:
      "Practice 2,200+ Prelims PYQs, track syllabus mastery, and prepare for UPSC CSE without coaching.",
    images: ["/icon-512.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WHYNOTUPSC",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('whynotupsc_reading_theme')==='paper'){document.documentElement.dataset.theme='paper';}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#050505] text-[#F5F5F5] font-sans selection:bg-[#D8A63A] selection:text-black">
        <PWAClientInitializer />
        <RealtimePresenceTracker />
        <GlobalBroadcastBanner />
        <GlobalLazyOverlays />
        <TacticalRateLimitToast />
        {children}
        <MobileBottomNav />
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
