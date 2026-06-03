import type { CandleRequest, MarketDataProvider, QuoteRequest } from "@/types";

import { alphaVantageProvider } from "@/services/market/adapters/alphavantage-provider";
import { finnhubProvider } from "@/services/market/adapters/finnhub-provider";
import { geckoterminalProvider } from "@/services/market/adapters/geckoterminal-provider";
import { twelveDataProvider } from "@/services/market/adapters/twelvedata-provider";

const providerChain: MarketDataProvider[] = [
  geckoterminalProvider,
  alphaVantageProvider,
  twelveDataProvider,
  finnhubProvider,
];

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

  throw new Error("No crypto provider available for request");
}

export const cryptoAdapter: MarketDataProvider = {
  id: "geckoterminal",
  label: "Crypto Adapter",
  supportsAssetClass: (assetClass) => assetClass === "crypto",
  getCandles(request) {
    return firstAvailable(request, "getCandles");
  },
  getQuote(request) {
    return firstAvailable(request, "getQuote");
  },
  async subscribe(request) {
    try {
      return await alphaVantageProvider.subscribe(request);
    } catch {
      return await geckoterminalProvider.subscribe(request);
    }
  },
};
