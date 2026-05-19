"use client";

import type { Instrument, MarketCandle, MarketSubscription, QuoteSnapshot, Timeframe } from "@/types";

import { generateMockCandles, generateMockQuote } from "@/services/market/mock-market-data";
import { getProviderSymbol, normalizeCandle, normalizeQuote, toBinanceInterval } from "@/services/market/normalization";

export async function subscribeToMarketStream(
  instrument: Instrument,
  timeframe: Timeframe,
  handlers: {
    onQuote?: (quote: QuoteSnapshot) => void;
    onCandle?: (candle: MarketCandle) => void;
    onError?: (error: Error) => void;
  },
): Promise<MarketSubscription> {
  if (instrument.assetClass === "crypto" && instrument.providerSymbols.binance) {
    const symbol = getProviderSymbol(instrument, "binance").toLowerCase();
    const interval = toBinanceInterval(timeframe);
    let fallbackIntervalId: ReturnType<typeof setInterval> | undefined;
    let socket: WebSocket | undefined;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let reconnectAttempts = 0;
    const MAX_RECONNECT = 10;

    const startFallback = () => {
      if (fallbackIntervalId) return;
      fallbackIntervalId = setInterval(() => {
        handlers.onQuote?.(generateMockQuote(instrument));
        const latest = generateMockCandles(instrument, timeframe, 2).at(-1);

        if (latest) {
          handlers.onCandle?.(latest);
        }
      }, 5_000);
    };

    const clearFallback = () => {
      if (fallbackIntervalId) {
        clearInterval(fallbackIntervalId);
        fallbackIntervalId = undefined;
      }
    };

    const scheduleReconnect = () => {
      if (reconnectTimer) return;
      reconnectAttempts += 1;
      if (reconnectAttempts > MAX_RECONNECT) {
        // give up — keep fallback running
        handlers.onError?.(new Error("Exceeded reconnect attempts for live stream"));
        startFallback();
        return;
      }

      // exponential backoff with jitter
      const backoff = Math.min(30_000, 500 * 2 ** (reconnectAttempts - 1));
      const jitter = Math.floor(Math.random() * 500);
      const wait = backoff + jitter;

      reconnectTimer = setTimeout(() => {
        reconnectTimer = undefined;
        connectSocket();
      }, wait);
    };

    const connectSocket = () => {
      try {
        socket = new WebSocket(
          `wss://stream.binance.com:9443/stream?streams=${symbol}@ticker/${symbol}@kline_${interval}`,
        );

        socket.addEventListener("message", (event) => {
          try {
            const payload = JSON.parse(event.data as string) as {
              data?: Record<string, unknown>;
            };
            const data = payload.data ?? {};

            if (data.e === "24hrTicker") {
              reconnectAttempts = 0;
              handlers.onQuote?.(
                normalizeQuote(instrument, "binance", {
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
              reconnectAttempts = 0;
              const candle = data.k as Record<string, unknown>;

              handlers.onCandle?.(
                normalizeCandle(instrument, timeframe, "binance", {
                  time: Number(candle.t),
                  open: String(candle.o),
                  high: String(candle.h),
                  low: String(candle.l),
                  close: String(candle.c),
                  volume: String(candle.v),
                }),
              );
            }
          } catch (error) {
            handlers.onError?.(
              error instanceof Error ? error : new Error("Failed to parse stream data"),
            );
          }
        });

        socket.addEventListener("open", () => {
          clearFallback();
          if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = undefined;
          }
          reconnectAttempts = 0;
        });

        socket.addEventListener("error", () => {
          handlers.onError?.(new Error("Live crypto stream error"));
          scheduleReconnect();
        });

        socket.addEventListener("close", () => {
          handlers.onError?.(new Error("Live crypto stream closed"));
          scheduleReconnect();
        });
      } catch (error) {
        handlers.onError?.(error instanceof Error ? error : new Error("Failed to open live stream"));
        scheduleReconnect();
      }
    };

    // start initial connection
    connectSocket();

    return {
      unsubscribe() {
        try {
          socket?.close();
        } catch {
          /* ignore */
        }

        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = undefined;
        }

        if (fallbackIntervalId) {
          clearInterval(fallbackIntervalId);
          fallbackIntervalId = undefined;
        }
      },
    };
  }

  const intervalId = setInterval(() => {
    handlers.onQuote?.(generateMockQuote(instrument));
    const latest = generateMockCandles(instrument, timeframe, 2).at(-1);

    if (latest) {
      handlers.onCandle?.(latest);
    }
  }, 5_000);

  return {
    unsubscribe() {
      clearInterval(intervalId);
    },
  };
}
