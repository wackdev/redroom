import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuestionsByYear, getSeoYears, slugifySubject } from "@/lib/pyq/seo-catalog";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import { getAppBaseUrl } from "@/lib/core/url";

const APP_URL = getAppBaseUrl();

export function generateStaticParams() {
  return getSeoYears().map((y) => ({ year: String(y.year) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year } = await params;
  const numericYear = Number(year);
  const { summary } = Number.isInteger(numericYear)
    ? getQuestionsByYear(numericYear)
    : { summary: null };

  if (!summary) {
    return { title: "UPSC Prelims Paper Not Found" };
  }

  const title = `UPSC Prelims ${summary.year} Question Paper & Answer Key (${summary.count} PYQs)`;
  const description = `Solve ${summary.count} authentic UPSC CSE Prelims ${summary.year} GS Paper-I questions sorted by subject with official answer keys and free timed mock practice.`;

  return {
    title,
    description,
    alternates: { canonical: `${APP_URL}/pyqs/year/${summary.year}` },
    openGraph: {
      title,
      description,
      url: `${APP_URL}/pyqs/year/${summary.year}`,
      type: "article",
    },
  };
}

export default async function YearPYQSeoPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const numericYear = Number(year);
  if (!Number.isInteger(numericYear)) notFound();

  const { summary, questions } = getQuestionsByYear(numericYear);
  if (!summary) notFound();

  const allYears = getSeoYears();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
      { "@type": "ListItem", position: 2, name: "Prelims PYQs", item: `${APP_URL}/pyqs` },
      {
        "@type": "ListItem",
        position: 3,
        name: `Prelims ${summary.year}`,
        item: `${APP_URL}/pyqs/year/${summary.year}`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName={`Prelims ${summary.year}`} moduleBadge="PAPER ARCHIVE" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#A1A1AA] flex items-center gap-2">
          <Link href="/" className="hover:text-[#F4C95D]">Home</Link>
          <span>/</span>
          <Link href="/pyqs" className="hover:text-[#F4C95D]">PYQ Arena</Link>
          <span>/</span>
          <span className="text-[#F4C95D]">{summary.year}</span>
        </nav>

        <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 space-y-4">
          <span className="inline-block rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#F4C95D]">
            {summary.count} Questions · GS Paper-I
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            UPSC CSE Prelims {summary.year} Question Paper
          </h1>
          <div className="flex flex-wrap gap-2">
            {summary.subjects.map((s) => (
              <Link
                key={s.name}
                href={`/pyqs/subject/${slugifySubject(s.name)}`}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#E4E4E7] hover:border-[#D8A63A]/50"
              >
                {s.name}: {s.count}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/pyqs?year=${summary.year}`}
              className="rounded-xl bg-[#D8A63A] px-5 py-2.5 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition"
            >
              Practice {summary.year} Interactively →
            </Link>
            <Link
              href="/tests"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs font-bold text-white hover:border-[#D8A63A]/50 transition"
            >
              Take Timed Simulation
            </Link>
          </div>
        </section>

        <section className="space-y-4">
          {questions.map((q, idx) => (
            <article
              key={String(q.id)}
              className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-md bg-[#D8A63A]/15 border border-[#D8A63A]/30 px-2 py-0.5 font-bold text-[#F4C95D]">
                  {q.subject}
                </span>
                {q.topic && (
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-[#D4D4D8]">
                    {q.topic}
                  </span>
                )}
                <span className="ml-auto text-[#A1A1AA]">Q{idx + 1}</span>
              </div>
              <p className="whitespace-pre-line text-sm sm:text-[15px] leading-relaxed text-white">
                {q.question}
              </p>
              <ul className="grid gap-1.5 sm:grid-cols-2 text-xs sm:text-sm text-[#E4E4E7]">
                {(q.options || []).map((opt) => (
                  <li
                    key={`${q.id}-${opt.id}`}
                    className="rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                  >
                    <strong className="font-mono text-[#F4C95D] mr-2">
                      ({String(opt.id).toUpperCase()})
                    </strong>
                    {opt.text}
                  </li>
                ))}
              </ul>
              <details className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-xs">
                <summary className="cursor-pointer font-mono font-bold text-[#F4C95D]">
                  Reveal Official Answer Key
                </summary>
                <p className="mt-2 text-emerald-300 font-mono font-bold">
                  Correct Option: ({String(q.correctAnswer).toUpperCase()})
                </p>
              </details>
            </article>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
            Browse All Prelims Years
          </h2>
          <div className="flex flex-wrap gap-2">
            {allYears.map((y) => (
              <Link
                key={y.year}
                href={`/pyqs/year/${y.year}`}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                  y.year === summary.year
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                    : "border-white/10 bg-white/5 text-[#E4E4E7] hover:border-[#D8A63A]/50"
                }`}
              >
                {y.year} ({y.count})
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
