import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  "",
  "/dashboard",
  "/syllabus",
  "/pyqs",
  "/mains-pyqs",
  "/mains-writing",
  "/answer-lab",
  "/csat",
  "/essay",
  "/ethics",
  "/optional",
  "/current-affairs",
  "/knowledge",
  "/revision",
  "/notes",
  "/tests",
  "/performance",
  "/3d-zone",
  "/assistant",
  "/interview",
  "/study-plan",
  "/study-room",
  "/chill-zone",
  "/leaderboard",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://whynotupsc.com").replace(/\/+$/, "");
  const now = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/current-affairs" || route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/pyqs" || route === "/syllabus" || route === "/current-affairs" ? 0.9 : 0.7,
  }));
}
