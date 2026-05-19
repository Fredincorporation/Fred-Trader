import type {
  CandleRequest,
  MarketCandle,
  MarketDataProvider,
  QuoteRequest,
} from "@/types";

import { generateMockCandles, generateMockQuote } from "@/services/market/mock-market-data";
import {
  getProviderSymbol,
  normalizeCandle,
  normalizeQuote,
  toBinanceInterval,
} from "@/services/market/normalization";

const restBaseUrl = "https://api.binance.com";
const wsBaseUrl = "wss://stream.binance.com:9443/ws";

function supportsBinanceSymbol(request: CandleRequest | QuoteRequest) {
  return Boolean(request.instrument.providerSymbols.binance);
}

async function fetchJson<T>(input: string) {
  const response = await fetch(input, {
    headers: {
      "Content-Type": "application/json",
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`Binance request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export const binanceProvider: MarketDataProvider = {
  id: "binance",
  label: "Binance",
  supportsAssetClass: (assetClass) => assetClass === "crypto",
  async getCandles(request) {
    if (!supportsBinanceSymbol(request)) {
      return generateMockCandles(request.instrument, request.timeframe, request.limit ?? 250);
    }

    const symbol = getProviderSymbol(request.instrument, "binance");
    const interval = toBinanceInterval(request.timeframe);
    const limit = request.limit ?? 250;
    const url = `${restBaseUrl}/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
    const data = await fetchJson<
      Array<
        [number, string, string, string, string, string, number, string, number, string, string, string]
      >
    >(url);

    return data.map((row) =>
      normalizeCandle(request.instrument, request.timeframe, "binance", {
        time: row[0],
        open: row[1],
        high: row[2],
        low: row[3],
        close: row[4],
        volume: row[5],
      }),
    );
  },
  async getQuote(request) {
    if (!supportsBinanceSymbol(request)) {
      return generateMockQuote(request.instrument);
    }

    const symbol = getProviderSymbol(request.instrument, "binance");
    const ticker = await fetchJson<{
      lastPrice: string;
      priceChange: string;
      priceChangePercent: string;
      bidPrice: string;
      askPrice: string;
      highPrice: string;
      lowPrice: string;
      volume: string;
      closeTime: number;
    }>(`${restBaseUrl}/api/v3/ticker/24hr?symbol=${symbol}`);

    return normalizeQuote(request.instrument, "binance", {
      price: Number(ticker.lastPrice),
      change: Number(ticker.priceChange),
      changePercent: Number(ticker.priceChangePercent),
      bid: Number(ticker.bidPrice),
      ask: Number(ticker.askPrice),
      high24h: Number(ticker.highPrice),
      low24h: Number(ticker.lowPrice),
      volume24h: Number(ticker.volume),
      timestamp: ticker.closeTime,
    });
  },
  async subscribe(request) {
    if (typeof WebSocket === "undefined" || !supportsBinanceSymbol(request)) {
      return mockAdapter.subscribe(request);
    }

    const symbol = getProviderSymbol(request.instrument, "binance").toLowerCase();
    const interval = toBinanceInterval(request.timeframe);
    const streams = [`${symbol}@ticker`, `${symbol}@kline_${interval}`];
    const socket = new WebSocket(`${wsBaseUrl}/${streams.join("/")}`);

    socket.addEventListener("message", (event) => {
      try {
        const payload = JSON.parse(event.data as string) as {
          e?: string;
          data?: unknown;
        };

        const data = (payload.data ?? payload) as Record<string, unknown>;

        if (data.e === "24hrTicker") {
          request.onQuote?.(
            normalizeQuote(request.instrument, "binance", {
              price: Number(data.c),
              change: Number(data.p),
              changePercent: Number(data.P),
              bid: Number(data.b),
              ask: Number(data.a),
              high24h: Number(data.h),
              low24h: Number(data.l),
              volume24h: Number(data.v),
              timestamp: Number(data.E),
            }),
          );
        }

        if (data.e === "kline" && typeof data.k === "object" && data.k) {
          const kline = data.k as Record<string, unknown>;
          const candle: MarketCandle = normalizeCandle(
            request.instrument,
            request.timeframe,
            "binance",
            {
              time: Number(kline.t),
              open: String(kline.o),
              high: String(kline.h),
              low: String(kline.l),
              close: String(kline.c),
              volume: String(kline.v),
            },
          );

          request.onCandle?.(candle);
        }
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("Failed to parse Binance stream"),
        );
      }
    });

    socket.addEventListener("error", () => {
      request.onError?.(new Error("Binance WebSocket stream failed"));
    });

    return {
      unsubscribe() {
        socket.close();
      },
    };
  },
};

import { mockAdapter } from "@/services/market/adapters/mock-adapter";
