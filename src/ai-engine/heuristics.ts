import type { AnalysisContext, AnalysisResult } from "@/types";

function baseSignalFromTrend(context: AnalysisContext) {
  const { indicators, newsSentiment } = context;
  const sentimentLabel = newsSentiment?.label ?? "neutral";
  const signalScore =
    (indicators.trend === "uptrend" ? 1 : indicators.trend === "downtrend" ? -1 : 0) +
    (indicators.rsi14 && indicators.rsi14 < 35 ? 1 : 0) +
    (indicators.rsi14 && indicators.rsi14 > 70 ? -1 : 0) +
    (indicators.macdHistogram && indicators.macdHistogram > 0 ? 1 : -1) +
    (sentimentLabel === "positive" ? 1 : sentimentLabel === "negative" ? -1 : 0);

  if (signalScore >= 2) {
    return { signal: "BUY" as const, bias: "BULLISH" as const };
  }

  if (signalScore <= -2) {
    return { signal: "SELL" as const, bias: "BEARISH" as const };
  }

  return { signal: "WAIT" as const, bias: "NEUTRAL" as const };
}

function reasoningByAssetClass(context: AnalysisContext) {
  const baseReasoning = [
    `Trend state is ${context.indicators.trend}.`,
    `Volatility regime is ${context.indicators.volatility}.`,
    context.newsSentiment?.summary ?? "No headline sentiment is available.",
  ];

  switch (context.instrument.assetClass) {
    case "forex":
      return [
        ...baseReasoning,
        "FX pairs are weighted toward macro rate differentials and dollar direction.",
      ];
    case "crypto":
      return [
        ...baseReasoning,
        "Crypto analysis prioritizes sentiment, momentum, and realized volatility.",
      ];
    case "indices":
      return [
        ...baseReasoning,
        "Index analysis leans on risk-on versus risk-off positioning.",
      ];
    case "metals":
      return [
        ...baseReasoning,
        "Metals analysis factors safe-haven demand and inflation sensitivity.",
      ];
    case "commodities":
      return [
        ...baseReasoning,
        "Commodity analysis leans on supply-side and macro growth narratives.",
      ];
    case "stocks":
      return [
        ...baseReasoning,
        "Stocks analysis emphasizes sentiment, leadership, and event-driven positioning.",
      ];
  }
}

export function buildHeuristicAnalysis(context: AnalysisContext): AnalysisResult {
  const directional = baseSignalFromTrend(context);
  const confidenceBase =
    Math.abs(context.newsSentiment?.score ?? 0) * 0.3 +
    (context.indicators.trend === "range" ? 8 : 18) +
    (context.indicators.volatility === "high" ? 10 : 18) +
    (context.indicators.macdHistogram ? Math.min(Math.abs(context.indicators.macdHistogram) * 100, 24) : 8);
  const confidence = Math.max(45, Math.min(92, Math.round(confidenceBase)));
  const risk =
    context.indicators.volatility === "high"
      ? "HIGH"
      : context.indicators.volatility === "medium"
        ? "MEDIUM"
        : "LOW";
  // Build numeric trade outputs (simple heuristic rules)
  const lastClose = context.candles.at(-1)?.close ?? context.quote.price ?? 0;
  let entryPrice: number | null = Math.round((lastClose + Number.EPSILON) * 100000) / 100000;
  let slPrice: number | null = null;
  let tpLevels: number[] | null = null;
  let positionSizeHint: number | null = null;
  let strategy: string | null = null;

  const confidenceFactor = Math.max(0.1, Math.min(1, confidence / 100));

  if (directional.signal === "BUY") {
    strategy = context.indicators.trend === "uptrend" ? "momentum" : "mean-reversion";
    // SL: use support if available, otherwise % below entry
    slPrice = context.indicators.support ?? Math.round((entryPrice * (1 - 0.01 * (risk === "HIGH" ? 4 : risk === "MEDIUM" ? 2.5 : 1.5))) * 100000) / 100000;
    // TP levels: 3 targets scaled by risk and confidence
    const p1 = Math.round((entryPrice * (1 + 0.01 * (risk === "HIGH" ? 2 : risk === "MEDIUM" ? 1.5 : 1))) * 100000) / 100000;
    const p2 = Math.round((entryPrice * (1 + 0.025 * (risk === "HIGH" ? 3 : risk === "MEDIUM" ? 2 : 1.5))) * 100000) / 100000;
    const p3 = Math.round((entryPrice * (1 + 0.05 * (risk === "HIGH" ? 6 : risk === "MEDIUM" ? 3 : 2))) * 100000) / 100000;
    tpLevels = [p1, p2, p3];
    positionSizeHint = Math.round(confidenceFactor * (risk === "HIGH" ? 0.03 : risk === "MEDIUM" ? 0.05 : 0.08) * 10000) / 10000;
  } else if (directional.signal === "SELL") {
    strategy = context.indicators.trend === "downtrend" ? "momentum" : "mean-reversion";
    slPrice = context.indicators.resistance ?? Math.round((entryPrice * (1 + 0.01 * (risk === "HIGH" ? 4 : risk === "MEDIUM" ? 2.5 : 1.5))) * 100000) / 100000;
    const p1s = Math.round((entryPrice * (1 - 0.01 * (risk === "HIGH" ? 2 : risk === "MEDIUM" ? 1.5 : 1))) * 100000) / 100000;
    const p2s = Math.round((entryPrice * (1 - 0.025 * (risk === "HIGH" ? 3 : risk === "MEDIUM" ? 2 : 1.5))) * 100000) / 100000;
    const p3s = Math.round((entryPrice * (1 - 0.05 * (risk === "HIGH" ? 6 : risk === "MEDIUM" ? 3 : 2))) * 100000) / 100000;
    tpLevels = [p1s, p2s, p3s];
    positionSizeHint = Math.round(confidenceFactor * (risk === "HIGH" ? 0.03 : risk === "MEDIUM" ? 0.05 : 0.08) * 10000) / 10000;
  }

  return {
    signal: directional.signal,
    bias: directional.bias,
    confidence,
    risk,
    summary: `${context.instrument.symbol} is showing a ${directional.bias.toLowerCase()} profile on the ${context.candles.at(-1)?.timeframe ?? "active"} view with ${context.newsSentiment?.label ?? "neutral"} headline tone.`,
    reasoning: reasoningByAssetClass(context),
    timeframe: context.candles.at(-1)?.timeframe ?? "1h",
    assetClass: context.instrument.assetClass,
    generatedAt: new Date().toISOString(),
    entryPrice,
    tpLevels,
    slPrice,
    positionSizeHint,
    strategy,
  };
}
