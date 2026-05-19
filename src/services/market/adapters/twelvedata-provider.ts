import type {
  MarketDataProvider,
  MarketSubscription,
  Timeframe,
} from "@/types";

import { serverEnv } from "@/lib/env";
import { mockAdapter } from "@/services/market/adapters/mock-adapter";
import {
  getProviderSymbol,
  getTimeframeStepMs,
  normalizeCandle,
  normalizeQuote,
} from "@/services/market/normalization";

function toTwelveDataInterval(timeframe: Timeframe) {
  switch (timeframe) {
    case "1m":
    case "5m":
    case "15m":
    case "30m":
    case "1h":
    case "4h":
      return timeframe;
    case "1d":
      return "1day";
    case "1M":
    case "1y":
      return "1day";
  }
}

export const twelveDataProvider: MarketDataProvider = {
  id: "twelvedata",
  label: "Twelve Data",
  supportsAssetClass: () => true,
  async getCandles(request) {
    if (!serverEnv.TWELVE_DATA_API_KEY) {
      return mockAdapter.getCandles(request);
    }

    const symbol = encodeURIComponent(getProviderSymbol(request.instrument, "twelvedata"));
    const interval = toTwelveDataInterval(request.timeframe);
    const limit = request.limit ?? 250;
    const response = await fetch(
      `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${interval}&outputsize=${limit}&apikey=${serverEnv.TWELVE_DATA_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Twelve Data request failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      values?: Array<{
        datetime: string;
        open: string;
        high: string;
        low: string;
        close: string;
        volume?: string;
      }>;
    };

    const values = json.values ?? [];

    return values
      .slice()
      .reverse()
      .map((value) =>
        normalizeCandle(request.instrument, request.timeframe, "twelvedata", {
          time: value.datetime,
          open: value.open,
          high: value.high,
          low: value.low,
          close: value.close,
          volume: value.volume ?? "0",
        }),
      );
  },
  async getQuote(request) {
    if (!serverEnv.TWELVE_DATA_API_KEY) {
      return mockAdapter.getQuote(request);
    }

    const symbol = encodeURIComponent(getProviderSymbol(request.instrument, "twelvedata"));
    const response = await fetch(
      `https://api.twelvedata.com/quote?symbol=${symbol}&apikey=${serverEnv.TWELVE_DATA_API_KEY}`,
      { next: { revalidate: 0 } },
    );

    if (!response.ok) {
      throw new Error(`Twelve Data quote failed with status ${response.status}`);
    }

    const json = (await response.json()) as {
      close?: string;
      change?: string;
      percent_change?: string;
      high?: string;
      low?: string;
      volume?: string;
      timestamp?: number;
    };

    return normalizeQuote(request.instrument, "twelvedata", {
      price: Number(json.close ?? 0),
      change: Number(json.change ?? 0),
      changePercent: Number(json.percent_change ?? 0),
      high24h: Number(json.high ?? 0),
      low24h: Number(json.low ?? 0),
      volume24h: Number(json.volume ?? 0),
      timestamp: json.timestamp ? json.timestamp * 1000 : Date.now(),
    });
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(async () => {
      try {
        const [quote, latestCandle] = await Promise.all([
          this.getQuote(request),
          this.getCandles({ ...request, limit: 2 }),
        ]);

        request.onQuote?.(quote);

        const candle = latestCandle.at(-1);

        if (candle) {
          request.onCandle?.(candle);
        }
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("Twelve Data polling failed"),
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
