import type { CandleRequest, MarketDataProvider, QuoteRequest } from "@/types";

import { alphaVantageProvider } from "@/services/market/adapters/alphavantage-provider";
import { finnhubProvider } from "@/services/market/adapters/finnhub-provider";
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
import { polygonProvider } from "@/services/market/adapters/polygon-provider";

const providerChain: MarketDataProvider[] = [
  polygonProvider,
  finnhubProvider,
  alphaVantageProvider,
  mockAdapter,
];

async function firstAvailable<T>(
  request: CandleRequest | QuoteRequest,
  method: "getCandles" | "getQuote",
) {
  for (const provider of providerChain) {
    try {
      if (method === "getCandles") {
        const candles = await provider.getCandles(request as CandleRequest);
        if (candles.length > 0) {
          return candles as T;
        }
      } else {
        const quote = await provider.getQuote(request as QuoteRequest);
        if (quote.price > 0) {
          return quote as T;
        }
      }
    } catch {
      continue;
    }
  }

  return (method === "getCandles"
    ? await mockAdapter.getCandles(request as CandleRequest)
    : await mockAdapter.getQuote(request as QuoteRequest)) as T;
}

export const stocksAdapter: MarketDataProvider = {
  id: "polygon",
  label: "Stocks Adapter",
  supportsAssetClass: (assetClass) => assetClass === "stocks",
  getCandles(request) {
    return firstAvailable(request, "getCandles");
  },
  getQuote(request) {
    return firstAvailable(request, "getQuote");
  },
  subscribe(request) {
    return polygonProvider.subscribe(request);
  },
};
