import type { Instrument, MarketCandle, QuoteSnapshot, Timeframe } from "@/types";

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class DataCache {
  private candleCache = new Map<string, CacheEntry<MarketCandle[]>>();
  private quoteCache = new Map<string, CacheEntry<QuoteSnapshot>>();
  private defaultTTL = 30000; // 30 seconds for candles

  /**
   * Generate a cache key for candle data
   */
  private getCandleKey(instrument: Instrument, timeframe: Timeframe, limit: number): string {
    return `candles:${instrument.id}:${timeframe}:${limit}`;
  }

  /**
   * Generate a cache key for quote data
   */
  private getQuoteKey(instrument: Instrument): string {
    return `quote:${instrument.id}`;
  }

  /**
   * Check if a cache entry is still valid
   */
  private isValid<T>(entry: CacheEntry<T>): boolean {
    return Date.now() < entry.expiresAt;
  }

  /**
   * Get cached candles
   */
  getCandles(
    instrument: Instrument,
    timeframe: Timeframe,
    limit: number,
  ): MarketCandle[] | null {
    const key = this.getCandleKey(instrument, timeframe, limit);
    const entry = this.candleCache.get(key);

    if (entry && this.isValid(entry)) {
      return entry.data;
    }

    // Remove expired entry
    if (entry) {
      this.candleCache.delete(key);
    }

    return null;
  }

  /**
   * Set cached candles
   */
  setCandles(
    instrument: Instrument,
    timeframe: Timeframe,
    limit: number,
    candles: MarketCandle[],
    ttl = this.defaultTTL,
  ): void {
    const key = this.getCandleKey(instrument, timeframe, limit);
    this.candleCache.set(key, {
      data: candles,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    });
  }

  /**
   * Get cached quote
   */
  getQuote(instrument: Instrument): QuoteSnapshot | null {
    const key = this.getQuoteKey(instrument);
    const entry = this.quoteCache.get(key);

    if (entry && this.isValid(entry)) {
      return entry.data;
    }

    // Remove expired entry
    if (entry) {
      this.quoteCache.delete(key);
    }

    return null;
  }

  /**
   * Set cached quote (shorter TTL - 10 seconds)
   */
  setQuote(instrument: Instrument, quote: QuoteSnapshot, ttl = 10000): void {
    const key = this.getQuoteKey(instrument);
    this.quoteCache.set(key, {
      data: quote,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    });
  }

  /**
   * Clear all candle cache for an instrument
   */
  clearInstrumentCandles(instrument: Instrument): void {
    const prefix = `candles:${instrument.id}:`;
    for (const key of this.candleCache.keys()) {
      if (key.startsWith(prefix)) {
        this.candleCache.delete(key);
      }
    }
  }

  /**
   * Clear all cache for an instrument
   */
  clearInstrument(instrument: Instrument): void {
    this.clearInstrumentCandles(instrument);
    const quoteKey = this.getQuoteKey(instrument);
    this.quoteCache.delete(quoteKey);
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    this.candleCache.clear();
    this.quoteCache.clear();
  }

  /**
   * Get cache stats
   */
  getStats() {
    return {
      candleCount: this.candleCache.size,
      quoteCount: this.quoteCache.size,
      totalSize: this.candleCache.size + this.quoteCache.size,
    };
  }
}

// Export singleton instance
export const marketDataCache = new DataCache();
