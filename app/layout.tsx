import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalBroadcastBanner from "@/components/GlobalBroadcastBanner";
import GlobalLazyOverlays from "@/components/GlobalLazyOverlays";
import RedroomCursor from "@/components/RedroomCursor";
import PWAClientInitializer from "@/components/PWAClientInitializer";
import TacticalRateLimitToast from "@/components/TacticalRateLimitToast";
import RealtimePresenceTracker from "@/components/RealtimePresenceTracker";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const viewport: Viewport = {
  themeColor: "#D8A63A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "WHYNOTUPSC | Why Not You?",
  description:
    "Every aspirant can dream of UPSC. The real question is — WHY NOT YOU? The digital operating system for UPSC Civil Services preparation.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "REDROOM",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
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
      <body className="min-h-full flex flex-col bg-[#050505] text-[#F5F5F5] font-sans selection:bg-[#D8A63A] selection:text-black">
        <PWAClientInitializer />
        <RealtimePresenceTracker />
        <RedroomCursor />
        <GlobalBroadcastBanner />
        <GlobalLazyOverlays />
        <TacticalRateLimitToast />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
