export type AssetClass =
  | "forex"
  | "metals"
  | "indices"
  | "commodities"
  | "crypto"
  | "stocks";

export type MarketDataProviderId =
  | "binance"
  | "twelvedata"
  | "finnhub"
  | "alphavantage"
  | "polygon"
  | "oanda"
  | "mock"
  | "geckoterminal";

export type Timeframe =
  | "1m"
  | "2m"
  | "3m"
  | "5m"
  | "15m"
  | "30m"
  | "1h"
  | "2h"
  | "3h"
  | "4h"
  | "6h"
  | "8h"
  | "12h"
  | "1d"
  | "1w"
  | "1M"
  | "1y";

export type ChartLayout = "single" | "double" | "quad";

export type MarketStatus = "open" | "closed" | "paused";

export interface ProviderSymbolMap {
  mock?: string;
  binance?: string;
  twelvedata?: string;
  finnhub?: string;
  alphavantage?: string;
  polygon?: string;
  oanda?: string;
  geckoterminal?: string;
}

export interface PrecisionConfig {
  price: number;
  volume: number;
}

export interface Instrument {
  id: string;
  slug: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  exchange: string;
  timezone: string;
  marketStatus: MarketStatus;
  baseAsset?: string;
  quoteAsset?: string;
  tags: string[];
  providerSymbols: ProviderSymbolMap;
  providers: MarketDataProviderId[];
  precision: PrecisionConfig;
  priceCurrency: string;
  description: string;
}

export interface MarketCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timeframe: Timeframe;
  symbol: string;
  provider: MarketDataProviderId;
}

export interface QuoteSnapshot {
  symbol: string;
  provider: MarketDataProviderId;
  price: number;
  change: number;
  changePercent: number;
  bid?: number | undefined;
  ask?: number | undefined;
  high24h?: number | undefined;
  low24h?: number | undefined;
  volume24h?: number | undefined;
  timestamp: number;
}

export interface SubscribeHandlers {
  onQuote?: (quote: QuoteSnapshot) => void;
  onCandle?: (candle: MarketCandle) => void;
  onError?: (error: Error) => void;
}

export interface MarketSubscription {
  unsubscribe: () => void;
}

export interface CandleRequest {
  instrument: Instrument;
  timeframe: Timeframe;
  limit?: number;
}

export interface QuoteRequest {
  instrument: Instrument;
}

export interface MarketDataProvider {
  id: MarketDataProviderId;
  label: string;
  supportsAssetClass: (assetClass: AssetClass) => boolean;
  getCandles: (request: CandleRequest) => Promise<MarketCandle[]>;
  getQuote: (request: QuoteRequest) => Promise<QuoteSnapshot>;
  subscribe: (
    request: CandleRequest & SubscribeHandlers,
  ) => Promise<MarketSubscription>;
}

export interface MarketIndicatorState {
  ema: boolean;
  sma: boolean;
  bollingerBands: boolean;
  rsi: boolean;
  macd: boolean;
  volume: boolean;
  supportResistance: boolean;
}
