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
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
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
      return mockAdapter;
  }
}

export const marketDataService = {
  async getCandles(instrument: Instrument, timeframe: Timeframe, limit = 250) {
    const adapter = resolveAdapter(instrument);
    return adapter.getCandles({ instrument, timeframe, limit });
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
