"use client";

import { useMemo } from "react";

import { Panel } from "@/components/ui/panel";
import { useUiStore } from "@/store/ui-store";

import { IndicatorControls } from "@/features/terminal/components/indicator-controls";
import { InstrumentChartCard } from "@/features/terminal/components/instrument-chart-card";

export function ChartWorkspace() {
  const chartLayout = useUiStore((state) => state.chartLayout);
  const chartInstrumentIds = useUiStore((state) => state.chartInstrumentIds);

  const visibleIds = useMemo(() => {
    switch (chartLayout) {
      case "single":
        return chartInstrumentIds.slice(0, 1);
      case "double":
        return chartInstrumentIds.slice(0, 2);
      case "quad":
        return chartInstrumentIds.slice(0, 4);
    }
  }, [chartInstrumentIds, chartLayout]);

  return (
    <div className="space-y-6">
      <Panel className="rounded-[1.9rem]">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Chart Workspace
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-100">
              Multi-chart layout with synchronized timeframe controls
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              All chart panels share the same timeframe state while rendering instrument-specific indicators and live updates.
            </p>
          </div>
          <IndicatorControls />
        </div>
      </Panel>

      <div className={chartLayout === "single" ? "space-y-6" : "grid gap-6 2xl:grid-cols-2"}>
        {visibleIds.map((instrumentId) => (
          <InstrumentChartCard key={instrumentId} instrumentId={instrumentId} />
        ))}
      </div>
    </div>
  );
}
