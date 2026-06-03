"use client";

import {
  CandlestickSeries,
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import { useEffect, useMemo, useRef } from "react";

import {
  calculateBollingerBands,
  calculateEma,
  calculateMacd,
  calculateRsi,
  calculateSma,
  calculateSupportResistance,
} from "@/indicators";
import type { MarketCandle, MarketIndicatorState } from "@/types";

function toChartTime(value: number): Time {
  return Math.floor(value / 1000) as UTCTimestamp;
}

function buildBaseChart(container: HTMLDivElement, height: number) {
  return createChart(container, {
    height,
    layout: {
      background: { type: ColorType.Solid, color: "transparent" },
      textColor: "#9fb1d1",
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: "rgba(255,255,255,0.04)" },
      horzLines: { color: "rgba(255,255,255,0.04)" },
    },
    timeScale: {
      borderColor: "rgba(255,255,255,0.08)",
      timeVisible: true,
      secondsVisible: false,
    },
    rightPriceScale: {
      borderColor: "rgba(255,255,255,0.08)",
    },
    localization: {
      priceFormatter: (price: number) =>
        new Intl.NumberFormat("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 4,
        }).format(price),
    },
    crosshair: {
      vertLine: { color: "rgba(98,210,255,0.2)" },
      horzLine: { color: "rgba(98,210,255,0.2)" },
    },
  });
}

interface TradingChartProps {
  candles: MarketCandle[];
  indicators: MarketIndicatorState;
}

export function TradingChart({ candles, indicators }: TradingChartProps) {
  const mainRef = useRef<HTMLDivElement>(null);
  const rsiRef = useRef<HTMLDivElement>(null);
  const macdRef = useRef<HTMLDivElement>(null);

  const sortedCandlesMemo = useMemo(() => {
    const sorted = [...candles].sort((a, b) => a.time - b.time);
    const dedup: MarketCandle[] = [];
    let lastChartTime: Time | null = null;

    for (const candle of sorted) {
      const chartTime = toChartTime(candle.time);
      if (lastChartTime !== null && chartTime === lastChartTime) {
        dedup[dedup.length - 1] = candle;
      } else {
        dedup.push(candle);
        lastChartTime = chartTime;
      }
    }

    return dedup;
  }, [candles]);

  const closes = useMemo(() => sortedCandlesMemo.map((candle) => candle.close), [sortedCandlesMemo]);

  useEffect(() => {
    if (!mainRef.current || !rsiRef.current || !macdRef.current || sortedCandlesMemo.length === 0) {
      return;
    }

    const mainChart = buildBaseChart(mainRef.current, 380);
    const rsiChart = buildBaseChart(rsiRef.current, 120);
    const macdChart = buildBaseChart(macdRef.current, 120);
    const charts: IChartApi[] = [mainChart, rsiChart, macdChart];

    const candleSeries = mainChart.addSeries(CandlestickSeries, {
      upColor: "#39d98a",
      downColor: "#ff6f91",
      borderVisible: false,
      wickUpColor: "#39d98a",
      wickDownColor: "#ff6f91",
    });
    // ensure candles are asc ordered and deduplicated for lightweight-charts
    const ensureAscUnique = <T extends { time: Time }>(items: T[]) => {
      const sorted = [...items].sort((a, b) => Number(a.time) - Number(b.time));
      const dedup: T[] = [];
      for (const it of sorted) {
        const previous = dedup[dedup.length - 1];
        if (!previous || Number(previous.time) !== Number(it.time)) {
          dedup.push(it);
        } else {
          dedup[dedup.length - 1] = it;
        }
      }
      return dedup;
    };

    const chartCandles = ensureAscUnique(
      sortedCandlesMemo.map((candle) => ({
        time: toChartTime(candle.time),
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      })),
    );

    candleSeries.setData(chartCandles);

    if (indicators.volume) {
      const volumeSeries = mainChart.addSeries(HistogramSeries, {
        priceScaleId: "",
        color: "rgba(98, 210, 255, 0.35)",
        priceFormat: { type: "volume" },
      });
      mainChart.priceScale("").applyOptions({
        scaleMargins: { top: 0.78, bottom: 0 },
      });
      volumeSeries.setData(
        ensureAscUnique(
          sortedCandlesMemo.map((candle) => ({
            time: toChartTime(candle.time),
            value: candle.volume,
            color:
              candle.close >= candle.open
                ? "rgba(57, 217, 138, 0.45)"
                : "rgba(255, 111, 145, 0.45)",
          })),
        ),
      );
    }

    if (indicators.ema) {
      const ema20 = calculateEma(closes, 20);
      const emaSeries = mainChart.addSeries(LineSeries, {
        color: "#62d2ff",
        lineWidth: 2,
      });
      emaSeries.setData(
        ensureAscUnique(
          ema20
            .map((value, index) => {
              if (value === null) {
                return null;
              }

              return {
                time: toChartTime(sortedCandlesMemo[index]!.time),
                value,
              };
            })
            .filter(Boolean) as Array<{ time: Time; value: number }>,
        ),
      );
    }

    if (indicators.sma) {
      const sma50 = calculateSma(closes, 50);
      const smaSeries = mainChart.addSeries(LineSeries, {
        color: "#ffbc58",
        lineWidth: 2,
      });
      smaSeries.setData(
        ensureAscUnique(
          sma50
            .map((value, index) => {
              if (value === null) {
                return null;
              }

              return {
                time: toChartTime(sortedCandlesMemo[index]!.time),
                value,
              };
            })
            .filter(Boolean) as Array<{ time: Time; value: number }>,
        ),
      );
    }

    if (indicators.bollingerBands) {
      const bands = calculateBollingerBands(closes, 20);
      const upperSeries = mainChart.addSeries(LineSeries, {
        color: "rgba(99, 102, 241, 0.8)",
        lineWidth: 1,
        lineStyle: 2,
      });
      const lowerSeries = mainChart.addSeries(LineSeries, {
        color: "rgba(99, 102, 241, 0.8)",
        lineWidth: 1,
        lineStyle: 2,
      });
      upperSeries.setData(
        ensureAscUnique(
          bands
            .map((band, index) => {
              if (!band) {
                return null;
              }

              return {
                time: toChartTime(sortedCandlesMemo[index]!.time),
                value: band.upper,
              };
            })
            .filter(Boolean) as Array<{ time: Time; value: number }>,
        ),
      );
      lowerSeries.setData(
        ensureAscUnique(
          bands
            .map((band, index) => {
              if (!band) {
                return null;
              }

              return {
                time: toChartTime(sortedCandlesMemo[index]!.time),
                value: band.lower,
              };
            })
            .filter(Boolean) as Array<{ time: Time; value: number }>,
        ),
      );
    }

    if (indicators.supportResistance) {
      const levels = calculateSupportResistance(candles, 30);

      if (levels.support) {
        const supportSeries = mainChart.addSeries(LineSeries, {
          color: "rgba(57, 217, 138, 0.8)",
          lineWidth: 1,
          lineStyle: 1,
        });
        supportSeries.setData(
          ensureAscUnique(
            sortedCandlesMemo
              .map((candle) => ({
                time: toChartTime(candle.time),
                value: levels.support ?? candle.close,
              }))
              .filter(Boolean) as Array<{ time: Time; value: number }>,
          ),
        );
      }

      if (levels.resistance) {
        const resistanceSeries = mainChart.addSeries(LineSeries, {
          color: "rgba(255, 111, 145, 0.8)",
          lineWidth: 1,
          lineStyle: 1,
        });
        resistanceSeries.setData(
          ensureAscUnique(
            sortedCandlesMemo
              .map((candle) => ({
                time: toChartTime(candle.time),
                value: levels.resistance ?? candle.close,
              }))
              .filter(Boolean) as Array<{ time: Time; value: number }>,
          ),
        );
      }
    }

    const rsiValues = calculateRsi(closes, 14);
    const rsiSeries = rsiChart.addSeries(LineSeries, {
      color: "#4be1b2",
      lineWidth: 2,
    });
    rsiSeries.setData(
      ensureAscUnique(
        rsiValues
          .map((value, index) => {
            if (value === null) {
              return null;
            }

            return { time: toChartTime(sortedCandlesMemo[index]!.time), value };
          })
          .filter(Boolean) as Array<{ time: Time; value: number }>,
      ),
    );

    const macd = calculateMacd(closes);
    const histogramSeries = macdChart.addSeries(HistogramSeries, {
      priceScaleId: "",
    });
    histogramSeries.setData(
      ensureAscUnique(
        macd.histogram
          .map((value, index) => {
            if (value === null) {
              return null;
            }

            return {
              time: toChartTime(sortedCandlesMemo[index]!.time),
              value,
              color: value >= 0 ? "rgba(57,217,138,0.55)" : "rgba(255,111,145,0.55)",
            };
          })
          .filter(Boolean) as Array<{ time: Time; value: number; color: string }>,
      ),
    );
    const macdLineSeries = macdChart.addSeries(LineSeries, {
      color: "#62d2ff",
      lineWidth: 2,
    });
    macdLineSeries.setData(
      ensureAscUnique(
        macd.macdLine
          .map((value, index) => {
            if (value === null) {
              return null;
            }

            return { time: toChartTime(sortedCandlesMemo[index]!.time), value };
          })
          .filter(Boolean) as Array<{ time: Time; value: number }>,
      ),
    );
    const signalSeries = macdChart.addSeries(LineSeries, {
      color: "#ffbc58",
      lineWidth: 2,
    });
    signalSeries.setData(
      ensureAscUnique(
        macd.signalLine
          .map((value, index) => {
            if (value === null) {
              return null;
            }

            return { time: toChartTime(sortedCandlesMemo[index]!.time), value };
          })
          .filter(Boolean) as Array<{ time: Time; value: number }>,
      ),
    );

    charts.forEach((chart) => chart.timeScale().fitContent());

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        charts.forEach((chart) => chart.applyOptions({ width }));
      }
    });

    resizeObserver.observe(mainRef.current);

    return () => {
      resizeObserver.disconnect();
      charts.forEach((chart) => chart.remove());
    };
  }, [candles, closes, indicators]);

  return (
    <div className="space-y-4">
      <div ref={mainRef} className="h-[380px] w-full overflow-hidden rounded-[1.5rem]" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[1.5rem] border border-white/6 bg-slate-950/45 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            RSI (14)
          </p>
          <div ref={rsiRef} className="h-[120px] w-full overflow-hidden rounded-[1.2rem]" />
        </div>
        <div className="rounded-[1.5rem] border border-white/6 bg-slate-950/45 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            MACD
          </p>
          <div ref={macdRef} className="h-[120px] w-full overflow-hidden rounded-[1.2rem]" />
        </div>
      </div>
    </div>
  );
}
