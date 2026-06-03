"use client";

import type { Instrument, MarketCandle, MarketSubscription, QuoteSnapshot, Timeframe } from "@/types";
import { marketDataService } from "@/services/market/market-data-service";

export async function subscribeToMarketStream(
  instrument: Instrument,
  timeframe: Timeframe,
  handlers: {
    onQuote?: (quote: QuoteSnapshot) => void;
    onCandle?: (candle: MarketCandle) => void;
    onError?: (error: Error) => void;
  },
): Promise<MarketSubscription> {
  return marketDataService.subscribe(instrument, timeframe, handlers);
}
