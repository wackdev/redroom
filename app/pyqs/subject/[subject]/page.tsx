import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getQuestionsBySubjectSlug,
  getSeoSubjects,
} from "@/lib/pyq/seo-catalog";
import { getStudyReferencesForSubject } from "@/lib/pyq/study-references";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import { getAppBaseUrl } from "@/lib/core/url";

const APP_URL = getAppBaseUrl();

export function generateStaticParams() {
  return getSeoSubjects().map((s) => ({ subject: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  const { summary } = getQuestionsBySubjectSlug(subject);
  if (!summary) {
    return { title: "Subject PYQs Not Found" };
  }
  const latestYear = summary.years[0] || 2026;
  const oldestYear = summary.years[summary.years.length - 1] || 1995;
  const title = `UPSC Prelims ${summary.name} PYQs (${oldestYear}–${latestYear})`;
  const description = `Practice ${summary.count} authentic UPSC CSE Prelims ${summary.name} previous year questions with official answer keys and NCERT / government study references. Free, no coaching required.`;

  return {
    title,
    description,
    alternates: { canonical: `${APP_URL}/pyqs/subject/${summary.slug}` },
    openGraph: {
      title,
      description,
      url: `${APP_URL}/pyqs/subject/${summary.slug}`,
      type: "article",
    },
  };
}

export default async function SubjectPYQSeoPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const { summary, questions } = getQuestionsBySubjectSlug(subject);
  if (!summary) notFound();

  const allSubjects = getSeoSubjects();
  const refs = getStudyReferencesForSubject(summary.name);
  const previewQuestions = questions.slice(0, 60);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
      { "@type": "ListItem", position: 2, name: "Prelims PYQs", item: `${APP_URL}/pyqs` },
      {
        "@type": "ListItem",
        position: 3,
        name: summary.name,
        item: `${APP_URL}/pyqs/subject/${summary.slug}`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName={`${summary.name} PYQs`} moduleBadge="SEO ARCHIVE" />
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
          <span className="text-[#F4C95D]">{summary.name}</span>
        </nav>

        <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1 font-bold text-[#F4C95D]">
              {summary.count} Authentic UPSC Questions
            </span>
            {summary.years.length > 0 && (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[#D4D4D8]">
                {summary.years[summary.years.length - 1]}–{summary.years[0]}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            UPSC Prelims {summary.name} PYQs
          </h1>
          <p className="text-sm text-[#D4D4D8] max-w-3xl leading-relaxed">
            Browse authentic UPSC CSE Prelims questions on {summary.name} ordered newest first.
            Each question pairs the official answer key with free NCERT &amp; government portal references.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/pyqs?subject=${encodeURIComponent(summary.name)}`}
              className="rounded-xl bg-[#D8A63A] px-5 py-2.5 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition"
            >
              Interactive Practice Mode →
            </Link>
            <Link
              href="/tests"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs font-bold text-white hover:border-[#D8A63A]/50 transition"
            >
              Launch Timed Mock Test
            </Link>
          </div>
        </section>

        {/* Official NCERT & Gov References */}
        <section className="rounded-2xl border border-[#D8A63A]/25 bg-[#D8A63A]/[0.06] p-5 space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
            Recommended Official Sources for {summary.name}
          </h2>
          <ul className="list-disc list-inside text-xs sm:text-sm text-[#E4E4E7] space-y-1">
            {refs.primaryNcerts.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            {refs.officialLinks.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/15 bg-black/40 px-3 py-1 font-mono text-[11px] text-[#E4E4E7] hover:border-[#D8A63A]/60 hover:text-[#F4C95D]"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </section>

        {/* Question List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-sm font-black uppercase tracking-wider text-white">
              Showing {previewQuestions.length} of {summary.count} Questions
            </h2>
            {summary.count > previewQuestions.length && (
              <Link
                href={`/pyqs?subject=${encodeURIComponent(summary.name)}`}
                className="font-mono text-xs text-[#F4C95D] hover:underline"
              >
                View all {summary.count} in Arena →
              </Link>
            )}
          </div>

          {previewQuestions.map((q, idx) => (
            <article
              key={String(q.id)}
              className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-md bg-[#D8A63A]/15 border border-[#D8A63A]/30 px-2 py-0.5 font-bold text-[#F4C95D]">
                  UPSC {q.year}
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
                <p className="mt-1 text-[#A1A1AA]">{refs.tip}</p>
              </details>
            </article>
          ))}
        </section>

        {/* Internal linking across subjects for SEO crawl depth */}
        <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-3">
          <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
            Explore Other Prelims Subjects
          </h2>
          <div className="flex flex-wrap gap-2">
            {allSubjects.map((s) => (
              <Link
                key={s.slug}
                href={`/pyqs/subject/${s.slug}`}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                  s.slug === summary.slug
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                    : "border-white/10 bg-white/5 text-[#E4E4E7] hover:border-[#D8A63A]/50"
                }`}
              >
                {s.name} ({s.count})
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
