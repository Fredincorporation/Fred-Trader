import type {
  CandleRequest,
  MarketDataProvider,
  MarketSubscription,
  QuoteRequest,
} from "@/types";

import { generateMockCandles, generateMockQuote } from "@/services/market/mock-market-data";

export const mockAdapter: MarketDataProvider = {
  id: "mock",
  label: "Mock Feed",
  supportsAssetClass: () => true,
  async getCandles(request: CandleRequest) {
    return generateMockCandles(request.instrument, request.timeframe, request.limit ?? 250);
  },
  async getQuote(request: QuoteRequest) {
    return generateMockQuote(request.instrument);
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(() => {
      request.onQuote?.(generateMockQuote(request.instrument));
      const latestCandle = generateMockCandles(request.instrument, request.timeframe, 2).at(-1);

      if (latestCandle) {
        request.onCandle?.(latestCandle);
      }
    }, 4000);

    return {
      unsubscribe() {
        clearInterval(interval);
      },
    };
  },
};
