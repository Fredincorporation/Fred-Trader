import { summarizeIndicators } from "@/indicators";
import { buildHeuristicAnalysis } from "@/ai-engine/heuristics";
import { refineAnalysisWithOpenAI } from "@/ai-engine/openai-analysis";
import { getNewsHeadlines, summarizeSentiment } from "@/services/news/news-service";
import type { AnalysisContext, AnalysisResult, Instrument, MarketCandle, QuoteSnapshot } from "@/types";

export async function buildAnalysisContext(
  instrument: Instrument,
  candles: MarketCandle[],
  quote: QuoteSnapshot,
): Promise<AnalysisContext> {
  const indicators = summarizeIndicators(candles);
  const headlines = await getNewsHeadlines(instrument);
  const sentiment = summarizeSentiment(headlines);

  return {
    instrument,
    quote,
    candles,
    indicators,
    marketTrend: indicators.trend,
    volatility: indicators.volatility,
    newsSentiment: sentiment,
    headlines: headlines.map((headline) => headline.title),
  };
}

export async function generateAnalysis(
  instrument: Instrument,
  candles: MarketCandle[],
  quote: QuoteSnapshot,
): Promise<AnalysisResult> {
  const context = await buildAnalysisContext(instrument, candles, quote);
  const heuristic = buildHeuristicAnalysis(context);

  return refineAnalysisWithOpenAI(context, heuristic);
}
