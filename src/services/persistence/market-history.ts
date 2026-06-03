import type { AnalysisResult, MarketCandle } from "@/types";

import { createSupabaseAdminClient } from "@/lib/supabase";

export async function persistHistoricalCandles(candles: MarketCandle[]) {
  const supabase = createSupabaseAdminClient();

  if (!supabase || candles.length === 0) {
    return;
  }

  const payload = candles.map((candle) => ({
    symbol: candle.symbol,
    timeframe: candle.timeframe,
    provider: candle.provider,
    time: new Date(candle.time).toISOString(),
    open: candle.open,
    high: candle.high,
    low: candle.low,
    close: candle.close,
    volume: candle.volume,
  }));

  await supabase.from("historical_candles").upsert(payload, {
    onConflict: "symbol,timeframe,time,provider",
  });
}

export async function persistAnalysisResult(
  result: AnalysisResult,
  symbol: string,
  userId?: string,
) {
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return;
  }

  const payload = {
    symbol,
    signal: result.signal,
    confidence: result.confidence,
    risk: result.risk,
    summary: result.summary,
    reasoning: result.reasoning,
    asset_class: result.assetClass,
    timeframe: result.timeframe,
    generated_at: result.generatedAt,
    entry_price: result.entryPrice ?? null,
    tp_levels: result.tpLevels ?? null,
    sl_price: result.slPrice ?? null,
    position_size_hint: result.positionSizeHint ?? null,
    strategy: result.strategy ?? null,
    user_id: userId ?? null,
  } as any;

  await supabase.from("ai_analysis_history").insert(payload);
}
