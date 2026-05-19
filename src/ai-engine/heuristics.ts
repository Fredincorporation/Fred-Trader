import type { AnalysisContext, AnalysisResult } from "@/types";

function baseSignalFromTrend(context: AnalysisContext) {
  const { indicators, newsSentiment } = context;
  const signalScore =
    (indicators.trend === "uptrend" ? 1 : indicators.trend === "downtrend" ? -1 : 0) +
    (indicators.rsi14 && indicators.rsi14 < 35 ? 1 : 0) +
    (indicators.rsi14 && indicators.rsi14 > 70 ? -1 : 0) +
    (indicators.macdHistogram && indicators.macdHistogram > 0 ? 1 : -1) +
    (newsSentiment.label === "positive" ? 1 : newsSentiment.label === "negative" ? -1 : 0);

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
    context.newsSentiment.summary,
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
    Math.abs(context.newsSentiment.score) * 0.3 +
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

  return {
    signal: directional.signal,
    bias: directional.bias,
    confidence,
    risk,
    summary: `${context.instrument.symbol} is showing a ${directional.bias.toLowerCase()} profile on the ${context.candles.at(-1)?.timeframe ?? "active"} view with ${context.newsSentiment.label} headline tone.`,
    reasoning: reasoningByAssetClass(context),
    timeframe: context.candles.at(-1)?.timeframe ?? "1h",
    assetClass: context.instrument.assetClass,
    generatedAt: new Date().toISOString(),
  };
}
