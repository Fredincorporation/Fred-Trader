import type { Instrument, MarketCandle, QuoteSnapshot } from "@/types";

import { getInstrumentsByAssetClass } from "@/services/market/lookup";
import { marketDataService } from "@/services/market/market-data-service";

/**
 * Market snapshot for a single instrument
 */
export interface MarketSnapshot {
  instrument: Instrument;
  quote: QuoteSnapshot;
  change24h?: number | undefined;
  changePercent24h?: number | undefined;
  high24h?: number | undefined;
  low24h?: number | undefined;
}

/**
 * Market overview across asset classes
 */
export interface MarketOverview {
  forex: MarketSnapshot[];
  metals: MarketSnapshot[];
  indices: MarketSnapshot[];
  commodities: MarketSnapshot[];
  crypto: MarketSnapshot[];
  stocks: MarketSnapshot[];
  timestamp: number;
}

/**
 * Get a single market snapshot for an instrument
 */
export async function getMarketSnapshot(
  instrument: Instrument,
): Promise<MarketSnapshot> {
  try {
    const quote = await marketDataService.getQuote(instrument);
    return {
      instrument,
      quote,
      change24h: quote.change,
      changePercent24h: quote.changePercent,
      high24h: quote.high24h,
      low24h: quote.low24h,
    };
  } catch {
    // Fallback to empty quote
    return {
      instrument,
      quote: {
        symbol: instrument.symbol,
        provider: "mock",
        price: 0,
        change: 0,
        changePercent: 0,
        timestamp: Date.now(),
      },
    };
  }
}

/**
 * Get market snapshots for multiple instruments
 */
export async function getMarketSnapshots(
  instruments: Instrument[],
): Promise<MarketSnapshot[]> {
  return Promise.all(instruments.map((instrument) => getMarketSnapshot(instrument)));
}

/**
 * Get market overview across all asset classes
 * Useful for dashboard and market overview pages
 */
export async function getMarketOverview(): Promise<MarketOverview> {
  const timestamp = Date.now();

  const [forex, metals, indices, commodities, crypto, stocks] = await Promise.all([
    getMarketSnapshots(getInstrumentsByAssetClass("forex")),
    getMarketSnapshots(getInstrumentsByAssetClass("metals")),
    getMarketSnapshots(getInstrumentsByAssetClass("indices")),
    getMarketSnapshots(getInstrumentsByAssetClass("commodities")),
    getMarketSnapshots(getInstrumentsByAssetClass("crypto")),
    getMarketSnapshots(getInstrumentsByAssetClass("stocks")),
  ]);

  return {
    forex,
    metals,
    indices,
    commodities,
    crypto,
    stocks,
    timestamp,
  };
}

/**
 * Get top movers (gainers/losers) across all instruments
 */
export async function getTopMovers(
  limit = 5,
): Promise<{ gainers: MarketSnapshot[]; losers: MarketSnapshot[] }> {
  const overview = await getMarketOverview();

  // Flatten all snapshots
  const allSnapshots = [
    ...overview.forex,
    ...overview.metals,
    ...overview.indices,
    ...overview.commodities,
    ...overview.crypto,
    ...overview.stocks,
  ];

  // Sort by change percent
  const sorted = [...allSnapshots].sort(
    (a, b) => (b.quote.changePercent ?? 0) - (a.quote.changePercent ?? 0),
  );

  return {
    gainers: sorted.slice(0, limit),
    losers: sorted.slice(-limit).reverse(),
  };
}

/**
 * Get market strength index across all asset classes
 * Returns percentage of instruments up vs down in each class
 */
export async function getMarketStrength(): Promise<Record<string, number>> {
  const overview = await getMarketOverview();

  const strength: Record<string, number> = {};

  for (const [assetClass, snapshots] of Object.entries(overview)) {
    if (typeof snapshots === "number") continue; // Skip timestamp

    const up = snapshots.filter((s: MarketSnapshot) => (s.quote.changePercent ?? 0) > 0).length;
    const total = snapshots.length;
    strength[assetClass] = total > 0 ? (up / total) * 100 : 50;
  }

  return strength;
}

/**
 * Calculate correlation between two instruments based on recent candles
 */
export async function calculateCorrelation(
  instrument1: Instrument,
  instrument2: Instrument,
  limit = 50,
): Promise<number> {
  try {
    const [candles1, candles2] = await Promise.all([
      marketDataService.getCandles(instrument1, "1h", limit),
      marketDataService.getCandles(instrument2, "1h", limit),
    ]);

    if (candles1.length === 0 || candles2.length === 0) {
      return 0;
    }

    // Calculate returns
    const returns1 = calculateReturns(candles1);
    const returns2 = calculateReturns(candles2);

    if (returns1.length === 0 || returns2.length === 0) {
      return 0;
    }

    // Calculate mean
    const mean1 = returns1.reduce((a, b) => a + b, 0) / returns1.length;
    const mean2 = returns2.reduce((a, b) => a + b, 0) / returns2.length;

    // Calculate covariance and standard deviations
    let covariance = 0;
    let variance1 = 0;
    let variance2 = 0;

    for (let i = 0; i < returns1.length && i < returns2.length; i++) {
      const diff1 = returns1[i]!;
      const diff2 = returns2[i]!;
      covariance += diff1 * diff2 - mean1;
      variance1 += diff1 * diff1 - mean1 * mean1;
      variance2 += diff2 * diff2 - mean2 * mean2;
    }

    const stdDev1 = Math.sqrt(variance1 / returns1.length);
    const stdDev2 = Math.sqrt(variance2 / returns2.length);

    if (stdDev1 === 0 || stdDev2 === 0) {
      return 0;
    }

    return covariance / (returns1.length * stdDev1 * stdDev2);
  } catch {
    return 0;
  }
}

/**
 * Calculate returns from candles
 */
function calculateReturns(candles: MarketCandle[]): number[] {
  const returns: number[] = [];

  for (let i = 1; i < candles.length; i++) {
    const prev = candles[i - 1]?.close;
    const current = candles[i]?.close;
    if (prev !== undefined && current !== undefined) {
      const ret = (current - prev) / prev;
      returns.push(ret);
    }
  }

  return returns;
}
