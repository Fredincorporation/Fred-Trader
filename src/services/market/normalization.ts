import { addDays, addHours, addMinutes } from "date-fns";

import type {
  Instrument,
  MarketCandle,
  MarketDataProviderId,
  QuoteSnapshot,
  Timeframe,
} from "@/types";

const timeframeMinutes: Record<Timeframe, number> = {
  "1m": 1,
  "2m": 2,
  "3m": 3,
  "5m": 5,
  "15m": 15,
  "30m": 30,
  "1h": 60,
  "2h": 120,
  "3h": 180,
  "4h": 240,
  "6h": 360,
  "8h": 480,
  "12h": 720,
  "1d": 1440,
  "1w": 10080,
  "1M": 43200,
  "1y": 525600,
};

export function getProviderSymbol(
  instrument: Instrument,
  provider: MarketDataProviderId,
) {
  return instrument.providerSymbols[provider] ?? instrument.symbol;
}

export function getTimeframeMinutes(timeframe: Timeframe) {
  return timeframeMinutes[timeframe];
}

export function getTimeframeStepMs(timeframe: Timeframe) {
  return timeframeMinutes[timeframe] * 60 * 1000;
}

export function getCandleRangeStart(limit: number, timeframe: Timeframe) {
  const now = new Date();

  switch (timeframe) {
    case "1m":
    case "2m":
    case "3m":
    case "5m":
    case "15m":
    case "30m":
      return addMinutes(now, -(limit * timeframeMinutes[timeframe]));
    case "1h":
    case "2h":
    case "3h":
    case "4h":
    case "6h":
    case "8h":
    case "12h":
      return addHours(now, -(limit * (timeframeMinutes[timeframe] / 60)));
    case "1d":
      return addDays(now, -limit);
    case "1w":
      return addDays(now, -(limit * 7));
    case "1M":
      return addDays(now, -(limit * 30));
    case "1y":
      return addDays(now, -(limit * 365));
  }
}

export function normalizeCandle(
  instrument: Instrument,
  timeframe: Timeframe,
  provider: MarketDataProviderId,
  input: {
    time: number | string | Date;
    open: number | string;
    high: number | string;
    low: number | string;
    close: number | string;
    volume?: number | string;
  },
): MarketCandle {
  return {
    symbol: instrument.symbol,
    provider,
    timeframe,
    time:
      input.time instanceof Date
        ? input.time.getTime()
        : typeof input.time === "string"
          ? new Date(input.time).getTime()
          : input.time,
    open: Number(input.open),
    high: Number(input.high),
    low: Number(input.low),
    close: Number(input.close),
    volume: Number(input.volume ?? 0),
  };
}

export function normalizeQuote(
  instrument: Instrument,
  provider: MarketDataProviderId,
  input: Partial<QuoteSnapshot> & { price: number; timestamp?: number },
): QuoteSnapshot {
  return {
    symbol: instrument.symbol,
    provider,
    price: input.price,
    change: input.change ?? 0,
    changePercent: input.changePercent ?? 0,
    ...(typeof input.bid === "number" ? { bid: input.bid } : {}),
    ...(typeof input.ask === "number" ? { ask: input.ask } : {}),
    ...(typeof input.high24h === "number" ? { high24h: input.high24h } : {}),
    ...(typeof input.low24h === "number" ? { low24h: input.low24h } : {}),
    ...(typeof input.volume24h === "number" ? { volume24h: input.volume24h } : {}),
    timestamp: input.timestamp ?? Date.now(),
  };
}

export function toBinanceInterval(timeframe: Timeframe) {
  switch (timeframe) {
    case "1y":
      return "1M";
    default:
      return timeframe;
  }
}

export function toFinnhubResolution(timeframe: Timeframe) {
  switch (timeframe) {
    case "1m":
      return "1";
    case "5m":
      return "5";
    case "15m":
      return "15";
    case "30m":
      return "30";
    case "1h":
      return "60";
    case "4h":
      return "240";
    case "1d":
      return "D";
    case "1M":
    case "1y":
      return "M";
  }
}

export function toOandaGranularity(timeframe: Timeframe) {
  switch (timeframe) {
    case "1m":
      return "M1";
    case "5m":
      return "M5";
    case "15m":
      return "M15";
    case "30m":
      return "M30";
    case "1h":
      return "H1";
    case "4h":
      return "H4";
    case "1d":
      return "D";
    case "1M":
    case "1y":
      return "M1";
  }
}
