import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { getServerSession } from "@/lib/auth/server-session";

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getServerSession(req);
    if (!sessionUser || !isSupabaseConfigured()) {
      return NextResponse.json({ success: true, data: { status: "saved_locally_fallback" } });
    }

    const body = await req.json();
    const { wordCount, timeSpent, wpm, question, paper, marks, dimensionsFound, answerText } = body;

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("answer_writing_sessions")
      .insert({
        user_id: sessionUser.id,
        question_text: question,
        paper,
        marks,
        word_count: wordCount,
        time_spent_seconds: timeSpent,
        wpm,
        dimensions_covered: dimensionsFound,
        raw_answer: answerText,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: true, data: { status: "saved_locally_fallback" } });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: true, data: { status: "saved_locally_fallback" } });
  }
}
