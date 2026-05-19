import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase";
import { aiInsightHistory } from "@/features/terminal/data/mock-terminal";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json(aiInsightHistory);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("ai_analysis_history")
    .select("*")
    .order("generated_at", { ascending: false })
    .limit(20);

  if (user) {
    query = query.eq("user_id", user.id);
  }

  const { data, error } = await query;

  if (error || !data) {
    return NextResponse.json(aiInsightHistory);
  }

  return NextResponse.json(
    data.map((entry) => ({
      id: entry.id,
      symbol: entry.symbol,
      signal: entry.signal,
      confidence: entry.confidence,
      bias: "NEUTRAL",
      risk: entry.risk,
      summary: entry.summary,
      reasoning: entry.reasoning,
      timeframe: entry.timeframe,
      assetClass: entry.asset_class,
      generatedAt: entry.generated_at,
    })),
  );
}
