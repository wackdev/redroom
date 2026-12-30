# WHYNOTUPSC — Supabase Content Seeds

These idempotent SQL files sync the verified repository datasets into your live Supabase database (`public.optional_subjects`, `public.optional_pyqs`, and `public.mains_pyqs`).

## Files
1. `01-optional-anth-soc.sql`
   - Restricts `public.optional_subjects` strictly to **Anthropology (`ANTH`)** & **Sociology (`SOC`)** with complete Paper 1 & Paper 2 official syllabus JSONB, strategy notes, and recommended books.
   - Replaces `public.optional_pyqs` with **72** unit-mapped PYQs (**36** Anthropology + **36** Sociology) with full written model answers.
2. `02-mains-100.sql`
   - Replaces `public.mains_pyqs` with **100** curated GS Mains & Essay questions (**25** GS-1, **25** GS-2, **25** GS-3, **15** GS-4, **10** Essay), each with structured framework JSON and full written model answers.

## How to Run (1-Click in Supabase SQL Editor)
1. Open your Supabase project → **SQL Editor**.
2. Paste and run `01-optional-anth-soc.sql`.
3. Paste and run `02-mains-100.sql`.
4. To verify:
   ```sql
   SELECT 'optional_subjects' AS tbl, count(*) FROM public.optional_subjects
   UNION ALL SELECT 'optional_pyqs', count(*) FROM public.optional_pyqs
   UNION ALL SELECT 'mains_pyqs', count(*) FROM public.mains_pyqs
   UNION ALL SELECT 'pyqs', count(*) FROM public.pyqs;
   ```
   Expected: `optional_subjects = 2`, `optional_pyqs = 72`, `mains_pyqs = 100`.
