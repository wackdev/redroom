import type { Metadata } from "next";
import Link from "next/link";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import OptionalHubClient from "@/components/optional/OptionalHubClient";
import { getAppBaseUrl } from "@/lib/core/url";

const APP_URL = getAppBaseUrl();

const TITLE = "UPSC Optional Hub — Anthropology & Sociology Syllabus, PYQs & Model Answers";
const DESCRIPTION =
  "Focused 500-mark UPSC CSE Optional hub exclusively for Anthropology and Sociology: complete Paper 1 & Paper 2 official syllabus mapping, unit-linked PYQs with full written model answers, thinkers vault, booklists, and local progress tracker.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${APP_URL}/optional` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${APP_URL}/optional`,
    type: "website",
  },
};

export default function OptionalPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Anthropology & Sociology Optional Hub",
        item: `${APP_URL}/optional`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName="Optional Hub" moduleBadge="ANTH & SOC" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="font-mono text-xs text-[#A1A1AA] flex items-center gap-2 print:hidden"
        >
          <Link href="/" className="hover:text-[#F4C95D]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#F4C95D]">Optional Hub (Anthropology &amp; Sociology)</span>
        </nav>

        <OptionalHubClient />
      </div>
    </main>
  );
}
