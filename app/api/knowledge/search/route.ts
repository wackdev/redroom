import { NextRequest, NextResponse } from "next/server";
import { searchKnowledgeEngine } from "@/lib/knowledge/knowledge-engine";
import { ApiResponse } from "@/lib/core/types";
import { KnowledgeSearchResponse, KnowledgeSearchResultItem } from "@/lib/knowledge/types";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";

interface FtsSearchRow {
  entity_type: string;
  entity_id: string;
  title: string;
  snippet: string;
  subject: string;
  rank: number;
}

const SEARCH_CACHE_HEADERS = {
  "Vercel-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<KnowledgeSearchResponse>>> {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();

    const searchResults = searchKnowledgeEngine(q);

    // Augment with Postgres FTS + pg_trgm RPC when Supabase is configured (zero-cost ₹0 search)
    if (q.length >= 2 && isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("search_upsc_knowledge", {
          query_text: q,
          max_results: 20,
        });

        if (!error && Array.isArray(data) && data.length > 0) {
          const seenTopics = new Set(searchResults.categories.topics.map((i) => i.id));
          const seenPyqs = new Set(searchResults.categories.pyqs.map((i) => i.id));

          for (const row of data as FtsSearchRow[]) {
            if (row.entity_type === "topic" && !seenTopics.has(row.entity_id)) {
              const item: KnowledgeSearchResultItem = {
                id: row.entity_id,
                category: "TOPICS",
                title: row.title,
                subject: row.subject,
                topicPath: row.subject,
                relevanceScore: Number(row.rank) || 0,
                previewText: row.snippet || "",
                sourceName: "Supabase FTS",
              };
              searchResults.categories.topics.push(item);
              seenTopics.add(row.entity_id);
              searchResults.totalResults += 1;
            } else if (row.entity_type === "pyq" && !seenPyqs.has(row.entity_id)) {
              const item: KnowledgeSearchResultItem = {
                id: row.entity_id,
                category: "PYQS",
                title: row.title,
                subject: row.subject,
                topicPath: row.subject,
                relevanceScore: Number(row.rank) || 0,
                previewText: row.snippet || "",
                sourceName: "Supabase FTS",
              };
              searchResults.categories.pyqs.push(item);
              seenPyqs.add(row.entity_id);
              searchResults.totalResults += 1;
            }
          }
        }
      } catch {
        // Gracefully fall back to local in-memory search engine
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: searchResults,
      },
      { headers: SEARCH_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Knowledge search failed";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "KNOWLEDGE_SEARCH_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
