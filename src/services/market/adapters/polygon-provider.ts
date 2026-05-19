import type {
  MarketDataProvider,
  MarketSubscription,
} from "@/types";

import { serverEnv } from "@/lib/env";
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
import { getCandleRangeStart, getProviderSymbol, getTimeframeMinutes, getTimeframeStepMs, normalizeCandle, normalizeQuote } from "@/services/market/normalization";

function polygonRange(timeframeMinutes: number) {
  if (timeframeMinutes >= 1440) {
    return { multiplier: 1, span: "day" };
  }

  if (timeframeMinutes >= 60) {
    return { multiplier: timeframeMinutes / 60, span: "hour" };
  }

  return { multiplier: timeframeMinutes, span: "minute" };
}

export const polygonProvider: MarketDataProvider = {
  id: "polygon",
  label: "Polygon",
  supportsAssetClass: () => true,
  async getCandles(request) {
    if (!serverEnv.POLYGON_API_KEY) {
      return mockAdapter.getCandles(request);
    }

    const timeframeMinutes = getTimeframeMinutes(request.timeframe);
    const { multiplier, span } = polygonRange(timeframeMinutes);
    const ticker = getProviderSymbol(request.instrument, "polygon");
    const start = getCandleRangeStart(request.limit ?? 250, request.timeframe).toISOString();
    const end = new Date().toISOString();
    const response = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/${multiplier}/${span}/${start}/${end}?adjusted=true&sort=asc&limit=${request.limit ?? 250}&apiKey=${serverEnv.POLYGON_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Polygon request failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      results?: Array<{ t: number; o: number; h: number; l: number; c: number; v?: number }>;
    };

    return (json.results ?? []).map((row) =>
      normalizeCandle(request.instrument, request.timeframe, "polygon", {
        time: row.t,
        open: row.o,
        high: row.h,
        low: row.l,
        close: row.c,
        volume: row.v ?? 0,
      }),
    );
  },
  async getQuote(request) {
    if (!serverEnv.POLYGON_API_KEY) {
      return mockAdapter.getQuote(request);
    }

    const ticker = getProviderSymbol(request.instrument, "polygon");
    const response = await fetch(
      `https://api.polygon.io/v2/last/trade/${ticker}?apiKey=${serverEnv.POLYGON_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Polygon quote failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      results?: { p?: number; t?: number };
    };

    const trade = json.results;

    return normalizeQuote(request.instrument, "polygon", {
      price: Number(trade?.p ?? 0),
      timestamp: Number(trade?.t ?? Date.now()),
    });
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(async () => {
      try {
        request.onQuote?.(await this.getQuote(request));
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("Polygon polling failed"),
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
