import type {
  MarketDataProvider,
  MarketSubscription,
} from "@/types";

import { serverEnv } from "@/lib/env";
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
import {
  getCandleRangeStart,
  getProviderSymbol,
  getTimeframeStepMs,
  normalizeCandle,
  normalizeQuote,
  toFinnhubResolution,
} from "@/services/market/normalization";

export const finnhubProvider: MarketDataProvider = {
  id: "finnhub",
  label: "Finnhub",
  supportsAssetClass: () => true,
  async getCandles(request) {
    if (!serverEnv.FINNHUB_API_KEY) {
      return mockAdapter.getCandles(request);
    }

    const symbol = getProviderSymbol(request.instrument, "finnhub");
    const resolution = toFinnhubResolution(request.timeframe);
    const limit = request.limit ?? 250;
    const from = Math.floor(getCandleRangeStart(limit, request.timeframe).getTime() / 1000);
    const to = Math.floor(Date.now() / 1000);
    const endpoint =
      request.instrument.assetClass === "stocks"
        ? "stock/candle"
        : request.instrument.assetClass === "crypto"
          ? "crypto/candle"
          : "forex/candle";
    const response = await fetch(
      `https://finnhub.io/api/v1/${endpoint}?symbol=${encodeURIComponent(symbol)}&resolution=${resolution}&from=${from}&to=${to}&token=${serverEnv.FINNHUB_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Finnhub request failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      c: number[];
      h: number[];
      l: number[];
      o: number[];
      s: string;
      t: number[];
      v: number[];
    };

    if (json.s !== "ok") {
      return mockAdapter.getCandles(request);
    }

    return json.t.map((time, index) =>
      normalizeCandle(request.instrument, request.timeframe, "finnhub", {
        time: time * 1000,
        open: json.o[index] ?? 0,
        high: json.h[index] ?? 0,
        low: json.l[index] ?? 0,
        close: json.c[index] ?? 0,
        volume: json.v[index] ?? 0,
      }),
    );
  },
  async getQuote(request) {
    if (!serverEnv.FINNHUB_API_KEY) {
      return mockAdapter.getQuote(request);
    }

    const symbol = getProviderSymbol(request.instrument, "finnhub");
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${serverEnv.FINNHUB_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Finnhub quote failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      c: number;
      d: number;
      dp: number;
      h: number;
      l: number;
      pc: number;
      t: number;
    };

    return normalizeQuote(request.instrument, "finnhub", {
      price: json.c,
      change: json.d,
      changePercent: json.dp,
      high24h: json.h,
      low24h: json.l,
      timestamp: json.t * 1000,
    });
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(async () => {
      try {
        request.onQuote?.(await this.getQuote(request));
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("Finnhub polling failed"),
        );
      }
    }, Math.min(getTimeframeStepMs(request.timeframe), 20_000));

    return {
      unsubscribe() {
        clearInterval(interval);
      },
    };
  },
};
