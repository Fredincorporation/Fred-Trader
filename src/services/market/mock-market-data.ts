import type { Instrument, MarketCandle, QuoteSnapshot, Timeframe } from "@/types";

import { getTimeframeStepMs, normalizeCandle, normalizeQuote } from "@/services/market/normalization";

function hashSymbol(symbol: string) {
  return symbol.split("").reduce((accumulator, character) => {
    return accumulator + character.charCodeAt(0);
  }, 0);
}

function seedFromInstrument(instrument: Instrument) {
  return hashSymbol(instrument.symbol) * 0.0013;
}

function basePriceForInstrument(instrument: Instrument) {
  // Forex pairs
  if (instrument.assetClass === "forex") {
    // JPY pairs have higher digits
    if (instrument.quoteAsset === "JPY") return 155;
    // ZAR has lower value
    if (instrument.id === "usd-zar") return 18.3;
    // Default forex ~1.09
    return 1.09;
  }

  // Metals
  if (instrument.assetClass === "metals") {
    if (instrument.id === "xau-usd") return 2365;
    if (instrument.id === "xag-usd") return 30.5;
    if (instrument.id === "xpd-usd") return 1050;
    if (instrument.id === "xpt-usd") return 975;
    return 30;
  }

  // Indices
  if (instrument.assetClass === "indices") {
    if (instrument.id === "nas100") return 18620;
    if (instrument.id === "us30") return 39120;
    if (instrument.id === "spx500") return 5260;
    if (instrument.id === "ger40") return 18520;
    if (instrument.id === "uk100") return 8290;
    if (instrument.id === "jp225") return 38850;
    if (instrument.id === "asix") return 16850;
    if (instrument.id === "aus200") return 7620;
    return 15000;
  }

  // Commodities
  if (instrument.assetClass === "commodities") {
    if (instrument.id === "wti") return 81.2;
    if (instrument.id === "brent") return 84.1;
    if (instrument.id === "natural-gas") return 2.85;
    if (instrument.id === "copper") return 4.25;
    if (instrument.id === "wheat") return 5.75;
    if (instrument.id === "corn") return 3.85;
    return 50;
  }

  // Crypto
  if (instrument.assetClass === "crypto") {
    if (instrument.id === "btc-usd") return 68450;
    if (instrument.id === "eth-usd") return 3520;
    if (instrument.id === "sol-usd") return 162;
    if (instrument.id === "ada-usd") return 0.95;
    if (instrument.id === "xrp-usd") return 2.45;
    if (instrument.id === "doge-usd") return 0.28;
    if (instrument.id === "link-usd") return 18.5;
    return 100;
  }

  // Stocks
  if (instrument.assetClass === "stocks") {
    if (instrument.id === "aapl") return 192;
    if (instrument.id === "msft") return 425;
    if (instrument.id === "tsla") return 181;
    if (instrument.id === "nvda") return 875;
    if (instrument.id === "googl") return 138;
    if (instrument.id === "amzn") return 185;
    if (instrument.id === "meta") return 475;
    if (instrument.id === "gm") return 45;
    if (instrument.id === "ibm") return 165;
    if (instrument.id === "jnj") return 155;
    if (instrument.id === "pg") return 165;
    if (instrument.id === "ko") return 63;
    return 150;
  }

  return 100;
}

function getVolumeMultiplierByAssetClass(
  assetClass: Instrument["assetClass"],
  timeframe: Timeframe,
): number {
  // Base multipliers by asset class
  const baseMultipliers: Record<Instrument["assetClass"], number> = {
    crypto: 10000,
    stocks: 5000,
    forex: 2000,
    metals: 1500,
    indices: 3000,
    commodities: 1000,
  };

  const baseMultiplier = baseMultipliers[assetClass];

  // Adjust by timeframe (longer timeframes have higher cumulative volume)
  const timeframeMultipliers: Record<Timeframe, number> = {
    "1m": 0.1,
    "2m": 0.15,
    "3m": 0.2,
    "5m": 0.3,
    "15m": 0.6,
    "30m": 1,
    "1h": 1.5,
    "2h": 2.5,
    "3h": 3.5,
    "4h": 4.5,
    "6h": 6,
    "8h": 8,
    "12h": 12,
    "1d": 24,
    "1w": 120,
    "1M": 480,
    "1y": 5760,
  };

  return baseMultiplier * (timeframeMultipliers[timeframe] ?? 1);
}

export function generateMockCandles(
  instrument: Instrument,
  timeframe: Timeframe,
  limit = 250,
): MarketCandle[] {
  const candles: MarketCandle[] = [];
  const basePrice = basePriceForInstrument(instrument);
  const stepMs = getTimeframeStepMs(timeframe);
  const now = Date.now();
  const seed = seedFromInstrument(instrument);
  const volumeMultiplier = getVolumeMultiplierByAssetClass(instrument.assetClass, timeframe);

  let close = basePrice;

  for (let index = limit - 1; index >= 0; index -= 1) {
    const time = now - index * stepMs;
    
    // Market-like wave patterns with different frequencies
    const wave = Math.sin(index / 8 + seed) * basePrice * 0.008;
    const drift = Math.cos(index / 21 + seed) * basePrice * 0.004;
    const noise = Math.sin(index * 0.53 + seed * 100) * basePrice * 0.0025;
    
    const open = close;
    close = Math.max(0.0001, open + wave + drift + noise);
    const high = Math.max(open, close) + Math.abs(noise * 1.8);
    const low = Math.min(open, close) - Math.abs(noise * 1.6);
    
    // Volume with realistic variation
    const volumeVariation = 0.5 + Math.abs(Math.sin(index * 0.13 + seed)) * 0.5;
    const volume = volumeMultiplier * volumeVariation * (1 + Math.abs(noise * 0.5));

    candles.push(
      normalizeCandle(instrument, timeframe, "mock", {
        time,
        open,
        high,
        low,
        close,
        volume: Math.round(volume),
      }),
    );
  }

  return candles;
}

export function generateMockQuote(instrument: Instrument): QuoteSnapshot {
  const candles = generateMockCandles(instrument, "1h", 48);
  const latest = candles.at(-1);
  const previous = candles.at(-2) ?? latest;

  if (!latest || !previous) {
    return normalizeQuote(instrument, "mock", { price: basePriceForInstrument(instrument) });
  }

  const change = latest.close - previous.close;
  const changePercent = previous.close === 0 ? 0 : (change / previous.close) * 100;

  return normalizeQuote(instrument, "mock", {
    price: latest.close,
    change,
    changePercent,
    bid: latest.close - 0.01,
    ask: latest.close + 0.01,
    high24h: Math.max(...candles.slice(-24).map((candle) => candle.high)),
    low24h: Math.min(...candles.slice(-24).map((candle) => candle.low)),
    volume24h: candles.slice(-24).reduce((sum, candle) => sum + candle.volume, 0),
    timestamp: latest.time,
  });
}
