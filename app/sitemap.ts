import type { MetadataRoute } from "next";

/**
 * Only publicly crawlable, guest-accessible routes belong in the sitemap.
 * Authenticated workspace pages (/dashboard, /study-plan, /notes, /revision, /profile, etc.)
 * are excluded to avoid thin login-gate indexing in Google Search.
 */
const PUBLIC_ROUTES = [
  "",
  "/pyqs",
  "/tests",
  "/syllabus",
  "/current-affairs",
  "/knowledge",
  "/optional",
  "/leaderboard",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://whynotupsc.com").replace(/\/+$/, "");
  const now = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/current-affairs" || route === "" ? "daily" : "weekly",
    priority:
      route === ""
        ? 1.0
        : route === "/pyqs" || route === "/tests" || route === "/syllabus" || route === "/current-affairs"
        ? 0.9
        : 0.7,
  }));
}
