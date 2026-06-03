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
    data.map((entry) => {
      const raw = entry as any;
      return {
        id: raw.id,
        symbol: raw.symbol,
        signal: raw.signal,
        confidence: raw.confidence,
        bias: raw.bias ?? "NEUTRAL",
        risk: raw.risk,
        summary: raw.summary,
        reasoning: raw.reasoning,
        timeframe: raw.timeframe,
        assetClass: raw.asset_class,
        generatedAt: raw.generated_at,
        entryPrice: raw.entry_price ?? null,
        tpLevels: raw.tp_levels ?? null,
        slPrice: raw.sl_price ?? null,
        positionSizeHint: raw.position_size_hint ?? null,
        strategy: raw.strategy ?? null,
      };
    }),
  );
}
