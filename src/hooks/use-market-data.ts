"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { fetchJson } from "@/api";
import { subscribeToMarketStream } from "@/services/market/client-stream-service";
import { getInstrumentBySymbol } from "@/services/market/lookup";
import type { AnalysisResult, MarketCandle, NewsHeadline, QuoteSnapshot, Timeframe } from "@/types";

interface AnalysisHistoryEntry extends AnalysisResult {
  symbol: string;
}

export function useMarketCandles(symbol: string, timeframe: Timeframe) {
  return useQuery({
    queryKey: ["market-candles", symbol, timeframe],
    queryFn: () =>
      fetchJson<MarketCandle[]>(
        `/api/market/candles?symbol=${encodeURIComponent(symbol)}&timeframe=${timeframe}`,
      ),
    enabled: Boolean(symbol),
    refetchInterval: 45_000,
  });
}

export function useMarketQuote(symbol: string) {
  return useQuery({
    queryKey: ["market-quote", symbol],
    queryFn: () =>
      fetchJson<QuoteSnapshot>(`/api/market/quote?symbol=${encodeURIComponent(symbol)}`),
    enabled: Boolean(symbol),
    refetchInterval: 15_000,
  });
}

export function useMarketNews(symbol: string) {
  return useQuery({
    queryKey: ["market-news", symbol],
    queryFn: () =>
      fetchJson<NewsHeadline[]>(`/api/news?symbol=${encodeURIComponent(symbol)}`),
    enabled: Boolean(symbol),
    refetchInterval: 5 * 60_000,
  });
}

export function useAiAnalysis(symbol: string, timeframe: Timeframe) {
  return useQuery({
    queryKey: ["ai-analysis", symbol, timeframe],
    queryFn: () =>
      fetchJson<AnalysisResult>(
        `/api/ai/analyze?symbol=${encodeURIComponent(symbol)}&timeframe=${timeframe}`,
      ),
    enabled: Boolean(symbol),
    refetchInterval: 60_000,
  });
}

export function useAiHistory() {
  return useQuery({
    queryKey: ["ai-history"],
    queryFn: () => fetchJson<AnalysisHistoryEntry[]>("/api/ai/history"),
    refetchInterval: 60_000,
  });
}

export function useLiveMarketStream(options: {
  symbol: string;
  timeframe: Timeframe;
  onQuote?: (quote: QuoteSnapshot) => void;
  onCandle?: (candle: MarketCandle) => void;
}) {
  const quoteHandlerRef = useRef(options.onQuote);
  const candleHandlerRef = useRef(options.onCandle);

  useEffect(() => {
    quoteHandlerRef.current = options.onQuote;
    candleHandlerRef.current = options.onCandle;
  }, [options.onCandle, options.onQuote]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const currentInstrument = getInstrumentBySymbol(options.symbol);

    if (!currentInstrument) {
      return;
    }

    async function start(instrument: NonNullable<typeof currentInstrument>) {
      const subscription = await subscribeToMarketStream(instrument, options.timeframe, {
        onQuote: (quote) => quoteHandlerRef.current?.(quote),
        onCandle: (candle) => candleHandlerRef.current?.(candle),
      });

      unsubscribe = subscription.unsubscribe;
    }

    void start(currentInstrument);

    return () => {
      unsubscribe?.();
    };
  }, [options.symbol, options.timeframe]);
}
