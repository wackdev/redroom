-- ============================================================================
-- WHYNOTUPSC / REDROOM — PHASE 3 ZERO-COST SEARCH (FTS + pg_trgm)
-- Provides ranked, typo-tolerant search across PYQs, Topics, Chunks & Notes
-- inside Supabase Postgres Free Tier (no paid vector DB required).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ----------------------------------------------------------------------------
-- 1. Generated tsvector columns & GIN indexes (safe & idempotent)
-- ----------------------------------------------------------------------------
ALTER TABLE public.pyqs
  ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector(
      'english',
      coalesce(subject, '') || ' ' ||
      coalesce(topic, '') || ' ' ||
      coalesce(subtopic, '') || ' ' ||
      coalesce(question, '') || ' ' ||
      coalesce(explanation, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_pyqs_search_vector ON public.pyqs USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_pyqs_question_trgm ON public.pyqs USING GIN (question gin_trgm_ops);

ALTER TABLE public.notes
  ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector(
      'english',
      coalesce(subject, '') || ' ' ||
      coalesce(topic, '') || ' ' ||
      coalesce(title, '') || ' ' ||
      coalesce(content, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_notes_search_vector ON public.notes USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_notes_title_trgm ON public.notes USING GIN (title gin_trgm_ops);

ALTER TABLE public.topics
  ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector(
      'english',
      coalesce(name, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(syllabus_code, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_topics_search_vector ON public.topics USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_topics_name_trgm ON public.topics USING GIN (name gin_trgm_ops);

ALTER TABLE public.source_chunks
  ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector(
      'english',
      coalesce(heading, '') || ' ' ||
      coalesce(subheading, '') || ' ' ||
      coalesce(searchable_content, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_source_chunks_search_vector ON public.source_chunks USING GIN (search_vector);

-- ----------------------------------------------------------------------------
-- 2. Unified SECURITY INVOKER Search RPC (respects caller RLS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.search_upsc_knowledge(
  query_text TEXT,
  max_results INT DEFAULT 20
)
RETURNS TABLE (
  entity_type TEXT,
  entity_id TEXT,
  title TEXT,
  snippet TEXT,
  subject TEXT,
  rank REAL
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  WITH q AS (
    SELECT
      websearch_to_tsquery('english', coalesce(trim(query_text), '')) AS tsq,
      coalesce(trim(query_text), '') AS raw
  )
  (
    SELECT
      'topic'::TEXT AS entity_type,
      t.id AS entity_id,
      t.name AS title,
      left(coalesce(t.description, ''), 200) AS snippet,
      coalesce(t.subject_id, '') AS subject,
      (ts_rank(t.search_vector, q.tsq) + similarity(t.name, q.raw) * 0.5)::REAL AS rank
    FROM public.topics t, q
    WHERE q.raw <> ''
      AND (t.search_vector @@ q.tsq OR t.name % q.raw)
    ORDER BY rank DESC
    LIMIT GREATEST(1, LEAST(max_results, 50))
  )
  UNION ALL
  (
    SELECT
      'pyq'::TEXT AS entity_type,
      p.id::TEXT AS entity_id,
      (p.year::TEXT || ' — ' || p.subject)::TEXT AS title,
      left(p.question, 220) AS snippet,
      p.subject AS subject,
      (ts_rank(p.search_vector, q.tsq) + similarity(p.question, q.raw) * 0.35)::REAL AS rank
    FROM public.pyqs p, q
    WHERE q.raw <> ''
      AND (p.search_vector @@ q.tsq OR p.question % q.raw)
    ORDER BY rank DESC
    LIMIT GREATEST(1, LEAST(max_results, 50))
  )
  ORDER BY rank DESC
  LIMIT GREATEST(1, LEAST(max_results, 50));
$$;
