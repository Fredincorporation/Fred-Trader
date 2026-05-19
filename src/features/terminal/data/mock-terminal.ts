import type { AnalysisResult, AssetClass, Instrument, NewsHeadline } from "@/types";

import { defaultInstrumentId, instrumentRegistry } from "@/services/market/instrument-registry";
import { generateMockQuote } from "@/services/market/mock-market-data";

export interface NavItem {
  href: string;
  label: string;
  description: string;
}

export interface AssetClassShortcut {
  assetClass: AssetClass;
  description: string;
}

export interface WatchlistItem {
  instrumentId: string;
  lastPrice: number;
  changePercent: number;
  spread: string;
  session: string;
}

export interface MarketOverviewStat {
  label: string;
  value: string;
  delta: string;
  tone: "positive" | "negative" | "neutral";
}

export interface SignalSummary {
  horizon: string;
  entryZone: string;
  invalidation: string;
  targetZone: string;
}

export interface AiInsightHistoryItem extends AnalysisResult {
  id: string;
  symbol: string;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", description: "Live market overview" },
  { href: "/watchlist", label: "Watchlist", description: "Saved instruments" },
  { href: "/ai-insights", label: "AI Insights", description: "Analysis history" },
  { href: "/settings", label: "Settings", description: "Preferences and providers" },
];

export const assetClassShortcuts: AssetClassShortcut[] = [
  { assetClass: "forex", description: "Major, cross, and exotic currency pairs." },
  { assetClass: "metals", description: "Inflation and safe-haven sensitive metals." },
  { assetClass: "indices", description: "Equity benchmarks across major regions." },
  { assetClass: "commodities", description: "Energy and macro-sensitive raw materials." },
  { assetClass: "crypto", description: "24/7 digital asset momentum and volatility." },
  { assetClass: "stocks", description: "Future-ready single-name support architecture." },
];

export const instruments: Instrument[] = instrumentRegistry;

const seedWatchlistIds = [defaultInstrumentId, "eur-usd", "xau-usd", "nas100"];

export const watchlistItems: WatchlistItem[] = seedWatchlistIds.map((instrumentId) => {
  const instrument = instrumentRegistry.find((entry) => entry.id === instrumentId);

  if (!instrument) {
    throw new Error(`Unknown instrument id: ${instrumentId}`);
  }

  const quote = generateMockQuote(instrument);

  return {
    instrumentId,
    lastPrice: quote.price,
    changePercent: quote.changePercent,
    spread: quote.bid && quote.ask ? `${(quote.ask - quote.bid).toFixed(2)}` : "0.10",
    session:
      instrument.assetClass === "crypto"
        ? "24/7"
        : instrument.assetClass === "forex"
          ? "London / New York"
          : "Global",
  };
});

export const dashboardStats: MarketOverviewStat[] = [
  {
    label: "Tracked Assets",
    value: `${instrumentRegistry.length}`,
    delta: "Registry loaded",
    tone: "positive",
  },
  {
    label: "Preferred Feed",
    value: "Unified Service",
    delta: "Provider-agnostic",
    tone: "neutral",
  },
  {
    label: "Live Market Mode",
    value: "Crypto Active",
    delta: "Binance streaming ready",
    tone: "positive",
  },
  {
    label: "Fallback Mode",
    value: "Typed Mock Data",
    delta: "Available without API keys",
    tone: "neutral",
  },
];

export const primaryInsight: AnalysisResult = {
  signal: "BUY",
  confidence: 76,
  bias: "BULLISH",
  risk: "MEDIUM",
  summary:
    "Momentum remains constructive while volatility is elevated enough to keep position sizing disciplined.",
  reasoning: [
    "Price is holding above the short-term moving average cluster.",
    "Volatility is elevated but not disorderly, supporting continuation setups.",
    "Headline sentiment remains net constructive for risk assets.",
  ],
  timeframe: "1h",
  assetClass: "crypto",
  generatedAt: new Date().toISOString(),
};

export const aiInsightHistory: AiInsightHistoryItem[] = [
  {
    id: "ai-1",
    symbol: "BTC/USD",
    signal: "BUY",
    confidence: 76,
    bias: "BULLISH",
    risk: "MEDIUM",
    summary: "Momentum remains constructive after a higher-low retest.",
    reasoning: ["Higher-low defended", "RSI recovered from neutral support", "Sentiment stable"],
    timeframe: "1h",
    assetClass: "crypto",
    generatedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
  {
    id: "ai-2",
    symbol: "XAU/USD",
    signal: "WAIT",
    confidence: 63,
    bias: "NEUTRAL",
    risk: "LOW",
    summary: "Gold is compressing near resistance ahead of fresh macro catalysts.",
    reasoning: ["Compression at highs", "Mixed macro bias", "No clean breakout confirmation"],
    timeframe: "4h",
    assetClass: "metals",
    generatedAt: new Date(Date.now() - 35 * 60_000).toISOString(),
  },
  {
    id: "ai-3",
    symbol: "EUR/USD",
    signal: "SELL",
    confidence: 71,
    bias: "BEARISH",
    risk: "MEDIUM",
    summary: "Dollar strength is preserving a lower-high sequence into the session handoff.",
    reasoning: ["Lower highs intact", "Macro divergence favors USD", "Weak rebound participation"],
    timeframe: "1h",
    assetClass: "forex",
    generatedAt: new Date(Date.now() - 75 * 60_000).toISOString(),
  },
];

export const newsHeadlines: NewsHeadline[] = [
  {
    id: "news-1",
    title: "Bitcoin demand firms as ETF flows stabilize into the New York open",
    source: "Market Wire",
    url: "https://example.com/bitcoin-demand",
    publishedAt: new Date(Date.now() - 8 * 60_000).toISOString(),
    assetClasses: ["crypto"],
    sentiment: "positive",
    impact: "high",
    summary: "Risk appetite improved as headline flows turned supportive for crypto markets.",
  },
  {
    id: "news-2",
    title: "Gold traders trim exposure while treasury yields hold inside a tight range",
    source: "Macro Desk",
    url: "https://example.com/gold-yields",
    publishedAt: new Date(Date.now() - 24 * 60_000).toISOString(),
    assetClasses: ["metals", "forex"],
    sentiment: "neutral",
    impact: "medium",
    summary: "Yields are steady, leaving gold without a strong near-term macro impulse.",
  },
  {
    id: "news-3",
    title: "US index futures edge higher as megacap earnings optimism returns",
    source: "Index Pulse",
    url: "https://example.com/index-futures",
    publishedAt: new Date(Date.now() - 46 * 60_000).toISOString(),
    assetClasses: ["indices", "stocks"],
    sentiment: "positive",
    impact: "medium",
    summary: "Broad risk sentiment improved, supporting indices and AI-linked stocks.",
  },
];

export const signalSummary: SignalSummary = {
  horizon: "Intraday swing",
  entryZone: "68,080 - 68,240",
  invalidation: "Below 67,480",
  targetZone: "69,420 - 70,050",
};
