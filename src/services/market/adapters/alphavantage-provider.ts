import type {
  MarketDataProvider,
  MarketSubscription,
  Timeframe,
} from "@/types";

import { serverEnv } from "@/lib/env";
import { getProviderSymbol, getTimeframeStepMs, normalizeCandle, normalizeQuote } from "@/services/market/normalization";

function alphaInterval(timeframe: Timeframe) {
  switch (timeframe) {
    case "1m":
    case "5m":
    case "15m":
    case "30m":
      return timeframe;
    case "1h":
      return "60min";
    case "4h":
    case "1d":
      return "Daily";
    case "1M":
    case "1y":
      return "Monthly";
  }
}

export const alphaVantageProvider: MarketDataProvider = {
  id: "alphavantage",
  label: "Alpha Vantage",
  supportsAssetClass: (assetClass) => assetClass === "forex" || assetClass === "stocks" || assetClass === "metals" || assetClass === "crypto",
  async getCandles(request) {
    if (!serverEnv.ALPHA_VANTAGE_API_KEY) {
      throw new Error("Alpha Vantage API key not configured");
    }

    const symbol = getProviderSymbol(request.instrument, "alphavantage");
    const interval = alphaInterval(request.timeframe);
    let url = "";

    if (request.instrument.assetClass === "stocks") {
      url =
        interval === "Daily"
          ? `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${serverEnv.ALPHA_VANTAGE_API_KEY}&outputsize=compact`
          : `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&apikey=${serverEnv.ALPHA_VANTAGE_API_KEY}&outputsize=compact`;
    } else {
      const fromSymbol = request.instrument.baseAsset ?? symbol.slice(0, 3);
      const toSymbol = request.instrument.quoteAsset ?? symbol.slice(-3);
      url =
        interval === "Daily"
          ? `https://www.alphavantage.co/query?function=FX_DAILY&from_symbol=${fromSymbol}&to_symbol=${toSymbol}&apikey=${serverEnv.ALPHA_VANTAGE_API_KEY}&outputsize=compact`
          : `https://www.alphavantage.co/query?function=FX_INTRADAY&from_symbol=${fromSymbol}&to_symbol=${toSymbol}&interval=${interval}&apikey=${serverEnv.ALPHA_VANTAGE_API_KEY}&outputsize=compact`;
    }

    const response = await fetch(url, { next: { revalidate: 0 } });

    if (!response.ok) {
      throw new Error(`Alpha Vantage request failed with status ${response.status}`);
    }

    const json = (await response.json()) as Record<string, Record<string, Record<string, string>>>;
    const seriesKey = Object.keys(json).find((key) => key.includes("Time Series"));
    const series = (seriesKey ? json[seriesKey] : undefined) ?? {};
    const entries = Object.entries(series).slice(0, request.limit ?? 250).reverse();

    return entries.map(([time, value]) =>
      normalizeCandle(request.instrument, request.timeframe, "alphavantage", {
        time,
        open: value["1. open"] ?? "0",
        high: value["2. high"] ?? "0",
        low: value["3. low"] ?? "0",
        close: value["4. close"] ?? "0",
        volume: value["5. volume"] ?? "0",
      }),
    );
  },
  async getQuote(request) {
    if (!serverEnv.ALPHA_VANTAGE_API_KEY) {
      throw new Error("Alpha Vantage API key not configured");
    }

    const symbol = getProviderSymbol(request.instrument, "alphavantage");

    if (request.instrument.assetClass === "stocks") {
      const response = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${serverEnv.ALPHA_VANTAGE_API_KEY}`,
        { next: { revalidate: 0 } },
      );
      const json = (await response.json()) as {
        "Global Quote"?: Record<string, string>;
      };
      const quote = json["Global Quote"] ?? {};

      return normalizeQuote(request.instrument, "alphavantage", {
        price: Number(quote["05. price"] ?? 0),
        change: Number(quote["09. change"] ?? 0),
        changePercent: Number((quote["10. change percent"] ?? "0").replace("%", "")),
        high24h: Number(quote["03. high"] ?? 0),
        low24h: Number(quote["04. low"] ?? 0),
      });
    }

    const candles = await this.getCandles({ ...request, timeframe: "1d", limit: 2 });
    const latest = candles.at(-1);
    const previous = candles.at(-2);

    if (!latest || !previous) {
      throw new Error("Insufficient candle data for quote calculation");
    }

    const change = latest.close - previous.close;

    return normalizeQuote(request.instrument, "alphavantage", {
      price: latest.close,
      change,
      changePercent: (change / previous.close) * 100,
      high24h: latest.high,
      low24h: latest.low,
      volume24h: latest.volume,
      timestamp: latest.time,
    });
  },
  async subscribe(request): Promise<MarketSubscription> {
    const interval = setInterval(async () => {
      try {
        request.onQuote?.(await this.getQuote(request));
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("Alpha Vantage polling failed"),
        );
      }
    }, Math.min(getTimeframeStepMs(request.timeframe), 60_000));

    return {
      unsubscribe() {
        clearInterval(interval);
      },
    };
  },
};

