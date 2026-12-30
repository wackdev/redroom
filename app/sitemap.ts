import type { MetadataRoute } from "next";
import { getSeoSubjects, getSeoYears } from "@/lib/pyq/seo-catalog";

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
  "/mains-pyqs",
  "/csat",
  "/ethics",
  "/essay",
  "/knowledge",
  "/reference",
  "/optional",
  "/leaderboard",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://whynotupsc.com").replace(/\/+$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/current-affairs" || route === "" ? "daily" : "weekly",
    priority:
      route === ""
        ? 1.0
        : route === "/pyqs" || route === "/tests" || route === "/syllabus" || route === "/current-affairs"
        ? 0.9
        : route === "/reference"
        ? 0.85
        : 0.75,
  }));

  const subjectEntries: MetadataRoute.Sitemap = getSeoSubjects().map((s) => ({
    url: `${baseUrl}/pyqs/subject/${s.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const yearEntries: MetadataRoute.Sitemap = getSeoYears().map((y) => ({
    url: `${baseUrl}/pyqs/year/${y.year}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: y.year >= 2020 ? 0.85 : 0.7,
  }));

  return [...staticEntries, ...subjectEntries, ...yearEntries];
}
