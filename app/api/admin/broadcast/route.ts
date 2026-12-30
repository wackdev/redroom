import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { ApiResponse } from "@/lib/core/types";
import { requireAdminSession } from "@/lib/auth/server-session";
import {
  AdminBroadcastMessage,
  globalBroadcastStore,
  addBroadcastToStore,
  removeBroadcastFromStore,
} from "@/lib/admin/broadcast-store";

export type { AdminBroadcastMessage };

const BROADCAST_CACHE_HEADERS = {
  "Vercel-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
  "Vercel-Cache-Tag": "broadcasts",
};

/**
 * GET /api/admin/broadcast
 * Returns all active broadcast announcements (CDN-cached for ₹0 Vercel Hobby efficiency).
 * Incoming Telegram commands are ingested strictly via /api/telegram/webhook instead of polling getUpdates here.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<AdminBroadcastMessage[]>>> {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "true";

    if (isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        const { data, error } = await supabase
          .from("admin_broadcasts")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          const mapped: AdminBroadcastMessage[] = data.map((row) => ({
            id: row.id,
            title: row.title,
            message: row.message,
            type: row.type || "directive",
            priority: row.priority || "Normal",
            actionLink: row.action_link,
            actionLabel: row.action_label,
            createdAt: row.created_at,
            author: row.author || "Admin",
            isActive: Boolean(row.is_active),
          }));

          const combined = [...globalBroadcastStore, ...mapped];
          const unique = Array.from(new Map(combined.map((item) => [item.id, item])).values());
          unique.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

          const result = all ? unique : unique.filter((b) => b.isActive);
          return NextResponse.json(
            { success: true, data: result },
            { headers: all ? { "Cache-Control": "private, no-store" } : BROADCAST_CACHE_HEADERS }
          );
        }
      } catch {
        // Offline fallback
      }
    }

    const unique = Array.from(new Map(globalBroadcastStore.map((item) => [item.id, item])).values());
    unique.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const result = all ? unique : unique.filter((b) => b.isActive);
    return NextResponse.json(
      { success: true, data: result },
      { headers: all ? { "Cache-Control": "private, no-store" } : BROADCAST_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load broadcasts";
    return NextResponse.json(
      { success: false, error: { code: "BROADCAST_FETCH_ERROR", message } },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/broadcast
 * Creates a new universal admin broadcast command/announcement.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<AdminBroadcastMessage>>> {
  const auth = await requireAdminSession(request);
  if (auth.response) return auth.response as NextResponse<ApiResponse<AdminBroadcastMessage>>;

  try {
    const body = await request.json();
    const {
      title,
      message,
      type = "directive",
      priority = "Normal",
      actionLink,
      actionLabel,
      author = "Admin Command",
    } = body;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_PARAMS", message: "Title and message are required" } },
        { status: 400 }
      );
    }

    const newBroadcast: AdminBroadcastMessage = {
      id: `bc-${Date.now()}`,
      title: String(title).trim(),
      message: String(message).trim(),
      type,
      priority,
      actionLink: actionLink || undefined,
      actionLabel: actionLabel || undefined,
      createdAt: new Date().toISOString(),
      author: String(author).trim() || "Admin Command",
      isActive: true,
    };

    addBroadcastToStore(newBroadcast);

    if (isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        await supabase.from("admin_broadcasts").insert({
          id: newBroadcast.id,
          title: newBroadcast.title,
          message: newBroadcast.message,
          type: newBroadcast.type,
          priority: newBroadcast.priority,
          action_link: newBroadcast.actionLink || null,
          action_label: newBroadcast.actionLabel || null,
          author: newBroadcast.author,
          is_active: true,
          created_at: newBroadcast.createdAt,
        });
      } catch {
        // Safe offline fallback
      }
    }

    try {
      revalidateTag("broadcasts", "max");
    } catch {}

    return NextResponse.json({ success: true, data: newBroadcast });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to post broadcast";
    return NextResponse.json(
      { success: false, error: { code: "BROADCAST_POST_ERROR", message: msg } },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/broadcast
 * Deactivates or removes a broadcast.
 */
export async function DELETE(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ deleted: boolean }>>> {
  const auth = await requireAdminSession(request);
  if (auth.response) return auth.response as NextResponse<ApiResponse<{ deleted: boolean }>>;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_PARAMS", message: "Missing id" } },
        { status: 400 }
      );
    }

    removeBroadcastFromStore(id);

    if (isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        await supabase.from("admin_broadcasts").delete().eq("id", id);
      } catch {}
    }

    try {
      revalidateTag("broadcasts", "max");
    } catch {}

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete broadcast";
    return NextResponse.json(
      { success: false, error: { code: "BROADCAST_DELETE_ERROR", message } },
      { status: 500 }
    );
  }
}
