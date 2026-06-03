import type { AssetClass, Instrument, MarketCandle, QuoteSnapshot } from "@/types/market";

export type TradingSignal = "BUY" | "SELL" | "WAIT";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type Bias = "BULLISH" | "BEARISH" | "NEUTRAL";

export interface IndicatorSnapshot {
  ema20?: number | undefined;
  sma50?: number | undefined;
  rsi14?: number | undefined;
  macd?: number | undefined;
  macdSignal?: number | undefined;
  macdHistogram?: number | undefined;
  bollingerUpper?: number | undefined;
  bollingerMiddle?: number | undefined;
  bollingerLower?: number | undefined;
  support?: number | undefined;
  resistance?: number | undefined;
  trend: "uptrend" | "downtrend" | "range";
  volatility: "low" | "medium" | "high";
}

export interface SentimentScore {
  score: number;
  label: "positive" | "neutral" | "negative";
  summary: string;
}

export interface AnalysisContext {
  instrument: Instrument;
  quote: QuoteSnapshot;
  candles: MarketCandle[];
  indicators: IndicatorSnapshot;
  marketTrend: string;
  volatility: string;
  newsSentiment: SentimentScore;
  headlines: string[];
}

export interface AnalysisResult {
  signal: TradingSignal;
  confidence: number;
  bias: Bias;
  risk: RiskLevel;
  summary: string;
  reasoning: string[];
  timeframe: string;
  assetClass: AssetClass;
  generatedAt: string;
  entryPrice?: number | null;
  tpLevels?: number[] | null;
  slPrice?: number | null;
  positionSizeHint?: number | null; // fraction of portfolio (0-1)
  strategy?: string | null;
}
