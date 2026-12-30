import { PYQQuestion } from "@/lib/core/types";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface ErrorNotebookEntry {
  question: PYQQuestion;
  reason: string;
  selectedOption?: string;
  personalNote?: string;
  reviseBeforePrelims?: boolean;
}

/**
 * Generates an XSS-safe, A4 print-ready HTML Error & Bookmark Notebook.
 * Aspirants can print or "Save as PDF" directly in the browser with ₹0 external dependencies.
 */
export function generateErrorNotebookHtml(
  entries: ErrorNotebookEntry[],
  title = "WHYNOTUPSC Personal Prelims Error & Revision Notebook"
): string {
  const safeTitle = escapeHtml(title);
  const generatedDate = escapeHtml(new Date().toISOString().slice(0, 10));

  const bodyHtml =
    entries.length === 0
      ? `<p class="empty">No bookmarked, wrong, or "Revise before Prelims" questions selected yet. Star questions or flag them while practicing in /pyqs.</p>`
      : entries
          .map((entry, idx) => {
            const q = entry.question;
            const opts = (q.options || [])
              .map(
                (o) =>
                  `<li><strong>(${escapeHtml(String(o.id).toUpperCase())})</strong> ${escapeHtml(
                    o.text
                  )}</li>`
              )
              .join("");
            const noteBlock = entry.personalNote?.trim()
              ? `<div class="note"><strong>My Note:</strong> ${escapeHtml(entry.personalNote.trim())}</div>`
              : "";
            const badge = entry.reviseBeforePrelims
              ? `<span class="tag tag-gold">Revise before Prelims</span>`
              : "";
            const wrongMeta = entry.selectedOption
              ? ` · Your pick: (${escapeHtml(entry.selectedOption.toUpperCase())})`
              : "";

            return `
              <article class="card">
                <div class="meta">
                  <span class="tag">${escapeHtml(q.subject || "GS")} · ${escapeHtml(String(q.year || ""))}</span>
                  <span class="reason">${escapeHtml(entry.reason)}${wrongMeta}</span>
                  ${badge}
                  <span class="num">#${idx + 1}</span>
                </div>
                <h3>${escapeHtml(q.question)}</h3>
                <ul class="opts">${opts}</ul>
                <p class="key">Official Answer Key: <strong>(${escapeHtml(
                  String(q.correctAnswer).toUpperCase()
                )})</strong></p>
                ${noteBlock}
              </article>
            `;
          })
          .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeTitle}</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, "Times New Roman", serif; color: #1c1917; background: #f6f1e7; margin: 0; padding: 20px; line-height: 1.5; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fffdf8; padding: 28px 32px; border: 1px solid #d6cbb5; border-radius: 8px; }
  header { border-bottom: 2px solid #9a6b0a; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
  .brand { font-family: system-ui, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0.2em; color: #9a6b0a; text-transform: uppercase; }
  h1 { margin: 4px 0 0; font-size: 22px; }
  .sub { margin: 4px 0 0; font-size: 12px; color: #57534e; font-family: system-ui, sans-serif; }
  .print-btn { font-family: system-ui, sans-serif; background: #1c1917; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .card { padding: 14px 0; border-bottom: 1px dashed #d6cbb5; page-break-inside: avoid; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-family: system-ui, sans-serif; font-size: 11px; color: #57534e; }
  .tag { background: #1c1917; color: #f4c95d; padding: 2px 7px; border-radius: 4px; font-weight: 700; font-size: 10px; }
  .tag-gold { background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; }
  .num { margin-left: auto; font-weight: 700; }
  h3 { margin: 8px 0; font-size: 14.5px; white-space: pre-line; }
  .opts { margin: 6px 0; padding-left: 18px; font-size: 13px; }
  .opts li { margin-bottom: 2px; }
  .key { margin: 6px 0 0; font-family: system-ui, sans-serif; font-size: 12px; color: #047857; }
  .note { margin-top: 6px; padding: 8px 10px; background: #fef3c7; border-left: 3px solid #9a6b0a; font-size: 12.5px; }
  .empty { padding: 24px 0; color: #57534e; font-size: 14px; }
  footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #d6cbb5; font-family: system-ui, sans-serif; font-size: 10px; color: #78716c; text-align: center; }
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
        <div class="brand">WHYNOTUPSC · Error &amp; Revision Notebook</div>
        <h1>${safeTitle}</h1>
        <p class="sub">${entries.length} question(s) · Generated ${generatedDate}</p>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </header>
    ${bodyHtml}
    <footer>Keep revising weak areas on a 1-3-7-21 day spaced-repetition schedule · WHYNOTUPSC</footer>
  </div>
</body>
</html>`;
}
