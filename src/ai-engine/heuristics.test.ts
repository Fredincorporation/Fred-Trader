import { describe, it, expect } from 'vitest';
import { buildHeuristicAnalysis } from './heuristics';

const mockContext = {
  instrument: {
    symbol: 'MOCK/USD',
    assetClass: 'crypto',
  },
  quote: {
    price: 115,
  },
  candles: [
    { time: 0, open: 100, high: 110, low: 95, close: 105, volume: 1000 },
    { time: 1, open: 105, high: 115, low: 100, close: 110, volume: 1200 },
    { time: 2, open: 110, high: 120, low: 105, close: 115, volume: 1500 },
  ],
  indicators: {
    trend: 'uptrend',
    volatility: 'medium',
    rsi14: 60,
    macdHistogram: 0.5,
  },
  newsSentiment: {
    label: 'neutral',
    score: 0,
    summary: 'No strong sentiment.',
  },
  userPreferences: {},
};

describe('heuristics', () => {
  it('produces an analysis with numeric entry and TP/SL levels', () => {
    const out = buildHeuristicAnalysis(mockContext as any);
    expect(out).toBeDefined();
    expect(typeof out.entryPrice).toBe('number');
    expect(Array.isArray(out.tpLevels)).toBe(true);
    expect(out.tpLevels).not.toBeNull();
    expect(out.tpLevels?.length).toBeGreaterThan(0);
    expect(typeof out.slPrice).toBe('number');
  });
});
