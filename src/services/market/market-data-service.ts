import type {
  Instrument,
  MarketCandle,
  MarketDataProvider,
  MarketSubscription,
  QuoteSnapshot,
  Timeframe,
} from "@/types";

import { cryptoAdapter } from "@/services/market/adapters/crypto-adapter";
import { forexAdapter } from "@/services/market/adapters/forex-adapter";
import { indicesAdapter } from "@/services/market/adapters/indices-adapter";
import { stocksAdapter } from "@/services/market/adapters/stocks-adapter";

function resolveAdapter(instrument: Instrument): MarketDataProvider {
  switch (instrument.assetClass) {
    case "crypto":
      return cryptoAdapter;
    case "forex":
    case "metals":
      return forexAdapter;
    case "indices":
    case "commodities":
      return indicesAdapter;
    case "stocks":
      return stocksAdapter;
    default:
      throw new Error(`Unknown asset class: ${instrument.assetClass}`);
  }
}

export const marketDataService = {
  async getCandles(instrument: Instrument, timeframe: Timeframe, limit = 250) {
    const adapter = resolveAdapter(instrument);
    return adapter.getCandles({ instrument, timeframe, limit });
  },
  async prefetchCandles(
    instruments: Instrument[],
    timeframe: Timeframe,
    limit = 250,
    concurrency = 5,
  ) {
    const results: Record<string, Awaited<ReturnType<typeof cryptoAdapter.getCandles>>> = {};

    // Process in batches to avoid overwhelming providers
    for (let i = 0; i < instruments.length; i += concurrency) {
      const batch = instruments.slice(i, i + concurrency);

      const promises = batch.map(async (instrument) => {
        try {
          const adapter = resolveAdapter(instrument);
          const candles = await adapter.getCandles({ instrument, timeframe, limit });
          results[instrument.symbol] = candles;
        } catch (err) {
          // Keep going on error; adapters have fallbacks
          console.error(`prefetchCandles error for ${instrument.symbol}:`, err instanceof Error ? err.message : err);
          results[instrument.symbol] = [] as any;
        }
      });

      await Promise.all(promises);
    }

    return results;
  },
  async getQuote(instrument: Instrument) {
    const adapter = resolveAdapter(instrument);
    return adapter.getQuote({ instrument });
  },
  async subscribe(
    instrument: Instrument,
    timeframe: Timeframe,
    handlers: {
      onQuote?: (quote: QuoteSnapshot) => void;
      onCandle?: (candle: MarketCandle) => void;
      onError?: (error: Error) => void;
    },
  ): Promise<MarketSubscription> {
    const adapter = resolveAdapter(instrument);

    return adapter.subscribe({
      instrument,
      timeframe,
      ...handlers,
    });
  },
};
