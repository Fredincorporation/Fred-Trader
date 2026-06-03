import type { AssetClass, ChartLayout, MarketDataProviderId, Timeframe } from "@/types";

export const timeframeOptions: Array<{ label: string; value: Timeframe }> = [
  { label: "1M", value: "1m" },
  { label: "5M", value: "5m" },
  { label: "15M", value: "15m" },
  { label: "30M", value: "30m" },
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
  { label: "1D", value: "1d" },
  { label: "1Y", value: "1y" },
];

export const chartLayoutOptions: Array<{ label: string; value: ChartLayout }> = [
  { label: "Single", value: "single" },
  { label: "Double", value: "double" },
  { label: "Quad", value: "quad" },
];

export const assetClassLabels: Record<AssetClass, string> = {
  forex: "Forex",
  metals: "Metals",
  indices: "Indices",
  commodities: "Commodities",
  crypto: "Crypto",
  stocks: "Stocks",
};

export const providerLabels: Record<MarketDataProviderId, string> = {
  alphavantage: "Alpha Vantage",
  binance: "Binance",
  finnhub: "Finnhub",
  geckoterminal: "GeckoTerminal",
  mock: "Mock Feed",
  oanda: "OANDA",
  polygon: "Polygon",
  twelvedata: "Twelve Data",
};

export const defaultIndicatorState = {
  ema: true,
  sma: true,
  bollingerBands: true,
  rsi: true,
  macd: true,
  volume: true,
  supportResistance: true,
} as const;

export const defaultChartSymbols = ["btc-usd", "eur-usd", "xau-usd", "nas100"] as const;
