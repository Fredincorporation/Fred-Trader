import type {
  MarketDataProvider,
  MarketSubscription,
} from "@/types";

import { serverEnv } from "@/lib/env";
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
import { getProviderSymbol, getTimeframeStepMs, normalizeCandle, normalizeQuote, toOandaGranularity } from "@/services/market/normalization";

function authHeaders() {
  return {
    Authorization: `Bearer ${serverEnv.OANDA_API_KEY}`,
    "Content-Type": "application/json",
  };
}

export const oandaProvider: MarketDataProvider = {
  id: "oanda",
  label: "OANDA",
  supportsAssetClass: (assetClass) => assetClass === "forex" || assetClass === "metals",
  async getCandles(request) {
    if (!serverEnv.OANDA_API_KEY) {
      return mockAdapter.getCandles(request);
    }

    const instrument = getProviderSymbol(request.instrument, "oanda");
    const response = await fetch(
      `${serverEnv.OANDA_BASE_URL}/v3/instruments/${instrument}/candles?price=M&granularity=${toOandaGranularity(request.timeframe)}&count=${request.limit ?? 250}`,
      {
        headers: authHeaders(),
        next: { revalidate: 0 },
      },
    );

    if (!response.ok) {
      throw new Error(`OANDA request failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      candles?: Array<{
        time: string;
        volume: number;
        mid: { o: string; h: string; l: string; c: string };
      }>;
    };

    return (json.candles ?? []).map((candle) =>
      normalizeCandle(request.instrument, request.timeframe, "oanda", {
        time: candle.time,
        open: candle.mid.o,
        high: candle.mid.h,
        low: candle.mid.l,
        close: candle.mid.c,
        volume: candle.volume,
      }),
    );
  },
  async getQuote(request) {
    if (!serverEnv.OANDA_API_KEY || !serverEnv.OANDA_ACCOUNT_ID) {
      return mockAdapter.getQuote(request);
    }

    const instrument = getProviderSymbol(request.instrument, "oanda");
    const response = await fetch(
      `${serverEnv.OANDA_BASE_URL}/v3/accounts/${serverEnv.OANDA_ACCOUNT_ID}/pricing?instruments=${instrument}`,
      {
        headers: authHeaders(),
        next: { revalidate: 0 },
      },
    );

    if (!response.ok) {
      throw new Error(`OANDA quote failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      prices?: Array<{
        bids?: Array<{ price: string }>;
        asks?: Array<{ price: string }>;
        closeoutBid?: string;
        closeoutAsk?: string;
        time?: string;
      }>;
    };

    const price = json.prices?.[0];
    const bid = Number(price?.bids?.[0]?.price ?? price?.closeoutBid ?? 0);
    const ask = Number(price?.asks?.[0]?.price ?? price?.closeoutAsk ?? 0);
    const mid = bid && ask ? (bid + ask) / 2 : bid || ask;

    return normalizeQuote(request.instrument, "oanda", {
      price: mid,
      bid,
      ask,
      timestamp: price?.time ? new Date(price.time).getTime() : Date.now(),
    });
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(async () => {
      try {
        request.onQuote?.(await this.getQuote(request));
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("OANDA polling failed"),
        );
      }
    }, Math.min(getTimeframeStepMs(request.timeframe), 15_000));

    return {
      unsubscribe() {
        clearInterval(interval);
      },
    };
  },
};
