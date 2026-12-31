import type { Metadata } from "next";
import Link from "next/link";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import ReferenceHubClient from "@/components/reference/ReferenceHubClient";
import { getAppBaseUrl } from "@/lib/core/url";

const APP_URL = getAppBaseUrl();

const TITLE = "UPSC Reference & Schemes Hub — Free Compendiums, Constitution & NCERT Tracker";
const DESCRIPTION =
  "Free UPSC CSE high-yield revision hub: 45 flagship central government schemes with Prelims traps, 35 landmark committees & commissions, Indian Constitution quick-reference, interactive Class VI–XII NCERT reading tracker, and static fact sheets.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${APP_URL}/reference` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${APP_URL}/reference`,
    type: "website",
  },
};

export default function ReferenceHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Reference Hub",
        item: `${APP_URL}/reference`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName="Reference Hub" moduleBadge="FREE COMPENDIUMS" />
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
          <span className="text-[#F4C95D]">Reference &amp; Schemes Hub</span>
        </nav>

        <ReferenceHubClient />
      </div>
    </main>
  );
}
