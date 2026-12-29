import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const noteUpsertSchema = z.object({
  id: z.string().optional(),
  subject: z.string().min(1).max(100).default("General Studies"),
  topic: z.string().max(160).optional(),
  title: z.string().min(1).max(200),
  content: z.string().max(50000).default(""),
  tags: z.array(z.string().max(40)).max(20).optional(),
  isPinned: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  const sessionUser = await getServerSession(request);
  if (!sessionUser?.id || !UUID_RE.test(sessionUser.id)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: { code: "DB_UNCONFIGURED", message: "Database is not configured." } },
      { status: 503, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("notes")
      .select("id, user_id, subject, topic, title, content, is_ai_generated, is_pinned, tags, created_at, updated_at")
      .eq("user_id", sessionUser.id)
      .order("updated_at", { ascending: false })
      .limit(200);

    if (error) throw error;

    const notes = (data || []).map((n) => ({
      id: String(n.id),
      userId: String(n.user_id),
      subject: n.subject,
      topic: n.topic,
      title: n.title,
      content: n.content,
      isAiGenerated: Boolean(n.is_ai_generated),
      isPinned: Boolean(n.is_pinned),
      tags: Array.isArray(n.tags) ? n.tags : [],
      createdAt: n.created_at,
      updatedAt: n.updated_at,
    }));

    return NextResponse.json(
      { success: true, data: { notes } },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load notes";
    return NextResponse.json(
      { success: false, error: { code: "NOTES_FETCH_ERROR", message: msg } },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  const sessionUser = await getServerSession(request);
  if (!sessionUser?.id || !UUID_RE.test(sessionUser.id)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: { code: "DB_UNCONFIGURED", message: "Database is not configured." } },
      { status: 503, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const raw = await request.json().catch(() => null);
    const parsed = noteUpsertSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_PARAMS", message: "Invalid note payload." } },
        { status: 400, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const supabase = createAdminClient();
    const row: Record<string, unknown> = {
      user_id: sessionUser.id,
      subject: parsed.data.subject,
      topic: parsed.data.topic || parsed.data.title,
      title: parsed.data.title,
      content: parsed.data.content,
      tags: parsed.data.tags || [parsed.data.subject],
      is_pinned: Boolean(parsed.data.isPinned),
      updated_at: new Date().toISOString(),
    };
    if (parsed.data.id && UUID_RE.test(parsed.data.id)) {
      row.id = parsed.data.id;
    }

    const { data, error } = await supabase
      .from("notes")
      .upsert(row)
      .select("id, user_id, subject, topic, title, content, is_ai_generated, is_pinned, tags, created_at, updated_at")
      .single();

    if (error) throw error;

    return NextResponse.json(
      {
        success: true,
        data: {
          note: {
            id: String(data.id),
            userId: String(data.user_id),
            subject: data.subject,
            topic: data.topic,
            title: data.title,
            content: data.content,
            isAiGenerated: Boolean(data.is_ai_generated),
            isPinned: Boolean(data.is_pinned),
            tags: Array.isArray(data.tags) ? data.tags : [],
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          },
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save note";
    return NextResponse.json(
      { success: false, error: { code: "NOTES_SAVE_ERROR", message: msg } },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const sessionUser = await getServerSession(request);
  if (!sessionUser?.id || !UUID_RE.test(sessionUser.id)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_PARAMS", message: "Valid note UUID is required." } },
      { status: 400, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id)
      .eq("user_id", sessionUser.id);
    if (error) throw error;

    return NextResponse.json(
      { success: true, data: { deleted: id } },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete note";
    return NextResponse.json(
      { success: false, error: { code: "NOTES_DELETE_ERROR", message: msg } },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
