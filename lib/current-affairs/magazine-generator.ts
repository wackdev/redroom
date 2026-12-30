import { CurrentAffairsArticle } from "@/lib/core/types";
import { escapeHtml } from "@/lib/telegram/bot-utils";

const PAPER_ORDER = ["GS-1", "GS-2", "GS-3", "GS-4", "Prelims", "Essay", "General"];

function normalizePaperBucket(raw?: string): string {
  const s = (raw || "").toUpperCase();
  if (s.includes("GS-1") || s.includes("GS 1") || s.includes("GS1")) return "GS-1";
  if (s.includes("GS-2") || s.includes("GS 2") || s.includes("GS2")) return "GS-2";
  if (s.includes("GS-3") || s.includes("GS 3") || s.includes("GS3")) return "GS-3";
  if (s.includes("GS-4") || s.includes("GS 4") || s.includes("GS4") || s.includes("ETHIC")) return "GS-4";
  if (s.includes("ESSAY")) return "Essay";
  if (s.includes("PRELIM")) return "Prelims";
  return "General";
}

function formatMonthLabel(monthKey: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!m) return monthKey;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1));
  return date.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Generates a standalone, XSS-safe, A4 print-ready Monthly Current Affairs Magazine HTML document.
 * Users can open it directly or click Print / Save as PDF with zero external PDF dependencies (₹0 budget).
 */
export function generateMonthlyMagazineHtml(
  monthKey: string,
  articles: CurrentAffairsArticle[],
  sourceNote?: string
): string {
  const safeMonth = escapeHtml(formatMonthLabel(monthKey));
  const groups = new Map<string, CurrentAffairsArticle[]>();

  for (const art of articles) {
    const bucket = normalizePaperBucket(art.gsPaper || art.category);
    if (!groups.has(bucket)) groups.set(bucket, []);
    groups.get(bucket)!.push(art);
  }

  const orderedBuckets = PAPER_ORDER.filter((b) => groups.has(b));

  const tocHtml = orderedBuckets
    .map((bucket) => {
      const count = groups.get(bucket)?.length || 0;
      return `<li><a href="#sec-${bucket}">${escapeHtml(bucket)}</a> <span class="count">(${count} items)</span></li>`;
    })
    .join("\n");

  const sectionsHtml = orderedBuckets
    .map((bucket) => {
      const list = groups.get(bucket) || [];
      const cards = list
        .map((art, idx) => {
          const extra = art as unknown as { prelimsFacts?: string[]; url?: string };
          const facts =
            Array.isArray(art.prelimsPoints) && art.prelimsPoints.length > 0
              ? art.prelimsPoints
              : Array.isArray(extra.prelimsFacts)
                ? extra.prelimsFacts
                : [];
          const factsHtml =
            facts.length > 0
              ? `<div class="facts"><strong>Prelims Pointers:</strong><ul>${facts
                  .slice(0, 6)
                  .map((f) => `<li>${escapeHtml(String(f))}</li>`)
                  .join("")}</ul></div>`
              : "";
          const rawUrl = art.sourceUrl || extra.url || "";
          const safeUrl =
            rawUrl && /^https?:\/\//i.test(rawUrl) ? escapeHtml(rawUrl) : "";
          const linkHtml = safeUrl
            ? `<p class="src-link">Source: <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                art.source || "Official Link"
              )}</a></p>`
            : `<p class="src-link">Source: ${escapeHtml(art.source || "Curated Feed")}</p>`;

          return `
            <article class="item">
              <div class="meta">
                <span class="badge">${escapeHtml(bucket)}</span>
                <span>${escapeHtml(art.date || monthKey)}</span>
                <span>${escapeHtml(art.category || "Current Affairs")}</span>
              </div>
              <h3>${idx + 1}. ${escapeHtml(art.title || "Untitled Briefing")}</h3>
              <p class="summary">${escapeHtml(art.summary || "")}</p>
              ${factsHtml}
              ${linkHtml}
            </article>
          `;
        })
        .join("\n");

      return `
        <section id="sec-${bucket}" class="paper-section">
          <h2>${escapeHtml(bucket)} — Current Affairs Compilation</h2>
          ${cards}
        </section>
      `;
    })
    .join("\n");

  const generatedAt = escapeHtml(new Date().toISOString().slice(0, 10));
  const noteHtml = sourceNote
    ? `<p class="note">${escapeHtml(sourceNote)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>WHYNOTUPSC Monthly Current Affairs — ${safeMonth}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, "Times New Roman", serif; color: #1c1917; background: #f6f1e7; margin: 0; padding: 24px; line-height: 1.55; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fffdf8; padding: 36px 40px; border: 1px solid #d6cbb5; border-radius: 8px; }
  header { border-bottom: 2px solid #9a6b0a; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
  .brand { font-family: system-ui, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: 0.2em; color: #9a6b0a; text-transform: uppercase; }
  h1 { margin: 4px 0 0; font-size: 26px; color: #1c1917; }
  .subtitle { margin: 4px 0 0; font-size: 13px; color: #57534e; font-family: system-ui, sans-serif; }
  .print-btn { font-family: system-ui, sans-serif; background: #1c1917; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .note { background: #fef3c7; border-left: 3px solid #9a6b0a; padding: 8px 12px; font-size: 12px; font-family: system-ui, sans-serif; color: #44403c; }
  .toc { background: #f6f1e7; border: 1px solid #e7dcc7; padding: 14px 18px; border-radius: 6px; margin-bottom: 24px; font-family: system-ui, sans-serif; font-size: 13px; }
  .toc h2 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #78350f; }
  .toc ul { margin: 0; padding-left: 18px; columns: 2; }
  .toc a { color: #1c1917; text-decoration: none; font-weight: 600; }
  .count { color: #78716c; font-size: 12px; }
  .paper-section { margin-top: 28px; page-break-inside: auto; }
  .paper-section > h2 { font-family: system-ui, sans-serif; font-size: 15px; text-transform: uppercase; letter-spacing: 0.08em; color: #78350f; border-bottom: 1px solid #d6cbb5; padding-bottom: 6px; }
  .item { padding: 14px 0; border-bottom: 1px dashed #d6cbb5; page-break-inside: avoid; }
  .meta { display: flex; gap: 10px; align-items: center; font-family: system-ui, sans-serif; font-size: 11px; color: #78716c; }
  .badge { background: #1c1917; color: #f4c95d; padding: 2px 7px; border-radius: 4px; font-weight: 700; font-size: 10px; }
  .item h3 { margin: 6px 0; font-size: 16px; color: #1c1917; }
  .summary { margin: 6px 0; font-size: 13.5px; color: #292524; }
  .facts { margin-top: 8px; padding: 8px 12px; background: #f6f1e7; border-radius: 4px; font-size: 12.5px; }
  .facts ul { margin: 4px 0 0; padding-left: 18px; }
  .src-link { margin: 6px 0 0; font-family: system-ui, sans-serif; font-size: 11px; color: #57534e; }
  .src-link a { color: #9a6b0a; }
  footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #d6cbb5; font-family: system-ui, sans-serif; font-size: 11px; color: #78716c; text-align: center; }
  @media print {
    body { background: #fff; padding: 0; }
    .sheet { border: none; padding: 0; max-width: none; }
    .print-btn { display: none; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <header>
      <div>
        <div class="brand">WHYNOTUPSC · Free Civil Services OS</div>
        <h1>Monthly Current Affairs Digest — ${safeMonth}</h1>
        <p class="subtitle">${articles.length} curated briefing(s) · Generated ${generatedAt} · Print to save as PDF</p>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </header>
    ${noteHtml}
    ${
      orderedBuckets.length > 0
        ? `<div class="toc"><h2>Contents</h2><ul>${tocHtml}</ul></div>${sectionsHtml}`
        : `<p class="summary">No current affairs briefings found for ${safeMonth} yet. Visit /current-affairs to refresh daily feeds.</p>`
    }
    <footer>Compiled by WHYNOTUPSC from public RSS feeds &amp; official releases · Zero-cost self-study edition</footer>
  </div>
</body>
</html>`;
}
