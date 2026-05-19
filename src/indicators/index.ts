import type { IndicatorSnapshot, MarketCandle } from "@/types";

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function calculateSma(values: number[], period: number) {
  if (values.length < period) {
    return [];
  }

  return values.map((_, index) => {
    if (index < period - 1) {
      return null;
    }

    return average(values.slice(index - period + 1, index + 1));
  });
}

export function calculateEma(values: number[], period: number) {
  const multiplier = 2 / (period + 1);
  const result: Array<number | null> = [];
  let previousEma: number | null = null;

  values.forEach((value, index) => {
    if (index < period - 1) {
      result.push(null);
      return;
    }

    if (previousEma === null) {
      previousEma = average(values.slice(index - period + 1, index + 1));
      result.push(previousEma);
      return;
    }

    previousEma = (value - previousEma) * multiplier + previousEma;
    result.push(previousEma);
  });

  return result;
}

export function calculateRsi(values: number[], period = 14) {
  const rsis: Array<number | null> = new Array(values.length).fill(null);

  if (values.length <= period) {
    return rsis;
  }

  let gains = 0;
  let losses = 0;

  for (let index = 1; index <= period; index += 1) {
    const delta = values[index]! - values[index - 1]!;
    gains += delta > 0 ? delta : 0;
    losses += delta < 0 ? Math.abs(delta) : 0;
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;
  rsis[period] = averageLoss === 0 ? 100 : 100 - 100 / (1 + averageGain / averageLoss);

  for (let index = period + 1; index < values.length; index += 1) {
    const delta = values[index]! - values[index - 1]!;
    const gain = delta > 0 ? delta : 0;
    const loss = delta < 0 ? Math.abs(delta) : 0;
    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;
    rsis[index] = averageLoss === 0 ? 100 : 100 - 100 / (1 + averageGain / averageLoss);
  }

  return rsis;
}

export function calculateMacd(values: number[]) {
  const ema12 = calculateEma(values, 12);
  const ema26 = calculateEma(values, 26);
  const macdLine = values.map((_, index) => {
    const fast = ema12[index];
    const slow = ema26[index];

    return fast !== null && fast !== undefined && slow !== null && slow !== undefined
      ? fast - slow
      : null;
  });
  const signalLine = calculateEma(
    macdLine.map((value) => value ?? 0),
    9,
  );
  const histogram = macdLine.map((value, index) => {
    if (value === null || signalLine[index] === null) {
      return null;
    }

    return value - (signalLine[index] ?? 0);
  });

  return { macdLine, signalLine, histogram };
}

export function calculateBollingerBands(values: number[], period = 20, deviation = 2) {
  return values.map((_, index) => {
    if (index < period - 1) {
      return null;
    }

    const slice = values.slice(index - period + 1, index + 1);
    const mean = average(slice);
    const variance =
      slice.reduce((sum, value) => sum + (value - mean) ** 2, 0) / slice.length;
    const standardDeviation = Math.sqrt(variance);

    return {
      upper: mean + deviation * standardDeviation,
      middle: mean,
      lower: mean - deviation * standardDeviation,
    };
  });
}

export function calculateSupportResistance(candles: MarketCandle[], window = 20) {
  if (candles.length < window) {
    return { support: null, resistance: null };
  }

  const recent = candles.slice(-window);

  return {
    support: Math.min(...recent.map((candle) => candle.low)),
    resistance: Math.max(...recent.map((candle) => candle.high)),
  };
}

export function summarizeIndicators(candles: MarketCandle[]): IndicatorSnapshot {
  const closes = candles.map((candle) => candle.close);
  const ema20 = calculateEma(closes, 20).at(-1) ?? undefined;
  const sma50 = calculateSma(closes, 50).at(-1) ?? undefined;
  const rsi14 = calculateRsi(closes, 14).at(-1) ?? undefined;
  const macd = calculateMacd(closes);
  const lastBands = calculateBollingerBands(closes, 20).at(-1) ?? undefined;
  const supportResistance = calculateSupportResistance(candles, 24);
  const latestClose = closes.at(-1) ?? 0;
  const priorClose = closes.at(-6) ?? latestClose;
  const priceDelta = latestClose - priorClose;
  const volatilityPercent =
    latestClose === 0 ? 0 : Math.abs((supportResistance.resistance ?? latestClose) - (supportResistance.support ?? latestClose)) / latestClose;

  return {
    ema20,
    sma50,
    rsi14,
    macd: macd.macdLine.at(-1) ?? undefined,
    macdSignal: macd.signalLine.at(-1) ?? undefined,
    macdHistogram: macd.histogram.at(-1) ?? undefined,
    bollingerUpper: lastBands?.upper,
    bollingerMiddle: lastBands?.middle,
    bollingerLower: lastBands?.lower,
    support: supportResistance.support ?? undefined,
    resistance: supportResistance.resistance ?? undefined,
    trend:
      priceDelta > 0 && latestClose > (ema20 ?? latestClose)
        ? "uptrend"
        : priceDelta < 0 && latestClose < (ema20 ?? latestClose)
          ? "downtrend"
          : "range",
    volatility:
      volatilityPercent > 0.06 ? "high" : volatilityPercent > 0.025 ? "medium" : "low",
  };
}
