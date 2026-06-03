import type { CandleRequest, MarketDataProvider, QuoteRequest } from "@/types";

import { finnhubProvider } from "@/services/market/adapters/finnhub-provider";
import { oandaProvider } from "@/services/market/adapters/oanda-provider";
import { twelveDataProvider } from "@/services/market/adapters/twelvedata-provider";

const providerChain: MarketDataProvider[] = [oandaProvider, twelveDataProvider, finnhubProvider];

async function firstAvailable<T>(
  request: CandleRequest | QuoteRequest,
  method: "getCandles" | "getQuote",
) {
  for (const provider of providerChain) {
    if (!provider.supportsAssetClass(request.instrument.assetClass)) {
      continue;
    }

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

  return Promise.reject(new Error("No forex provider available"));
}

export const forexAdapter: MarketDataProvider = {
  id: "oanda",
  label: "Forex Adapter",
  supportsAssetClass: (assetClass) => assetClass === "forex" || assetClass === "metals",
  getCandles(request) {
    return firstAvailable(request, "getCandles");
  },
  getQuote(request) {
    return firstAvailable(request, "getQuote");
  },
  subscribe(request) {
    return (providerChain[0] ?? (() => {
      throw new Error("No forex provider available");
    })()).subscribe(request);
  },
};

