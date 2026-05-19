// Market data services - Phase 2 normalized layer

// Core services
export { marketDataService } from "@/services/market/market-data-service";

// Lookup and discovery
export {
  getInstrumentById,
  getInstrumentBySlug,
  getInstrumentBySymbol,
  getInstrumentsByAssetClass,
  getInstrumentsByTag,
  getInstrumentsByAssetClassAndTag,
  searchInstruments,
} from "@/services/market/lookup";

// Mock data generation
export {
  generateMockCandles,
  generateMockQuote,
} from "@/services/market/mock-market-data";

// Normalization and conversion
export {
  getProviderSymbol,
  getTimeframeMinutes,
  getTimeframeStepMs,
  getCandleRangeStart,
  normalizeCandle,
  normalizeQuote,
} from "@/services/market/normalization";

// Caching layer
export { marketDataCache } from "@/services/market/cache";

// Data aggregation and snapshots
export {
  type MarketSnapshot,
  type MarketOverview,
  getMarketSnapshot,
  getMarketSnapshots,
  getMarketOverview,
  getTopMovers,
  getMarketStrength,
  calculateCorrelation,
} from "@/services/market/aggregator";

// Instrument registry
export { instrumentRegistry, defaultInstrumentId } from "@/services/market/instrument-registry";

// Types (re-exported from @/types for convenience)
export type {
  Instrument,
  MarketCandle,
  QuoteSnapshot,
  SubscribeHandlers,
  MarketSubscription,
  Timeframe,
  AssetClass,
  MarketDataProviderId,
  MarketStatus,
  ProviderSymbolMap,
  PrecisionConfig,
} from "@/types";
