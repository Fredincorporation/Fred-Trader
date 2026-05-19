"use client";

import { Badge } from "@/components/ui/badge";
import { useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";

import { ChartWorkspace } from "@/features/terminal/components/chart-workspace";

interface ChartWorkspaceShellProps {
  title: string;
  description: string;
}

export function ChartWorkspaceShell({
  title,
  description,
}: ChartWorkspaceShellProps) {
  const selectedInstrument = useSelectedInstrument();
  const activeTimeframe = useUiStore((state) => state.activeTimeframe);
  const chartLayout = useUiStore((state) => state.chartLayout);

  return (
    <div className="space-y-6">
      <div className="surface-panel-strong rounded-[2rem] px-6 py-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="info">{selectedInstrument?.symbol}</Badge>
              <Badge tone="neutral">{activeTimeframe}</Badge>
              <Badge tone="neutral">{chartLayout} layout</Badge>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-100">
                {title}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
                {description}
              </p>
            </div>
          </div>
          <div className="max-w-md rounded-[1.6rem] border border-white/6 bg-white/4 px-4 py-4 text-sm text-muted">
            Provider adapters normalize symbol mappings, candle structures, live streams, and precision before any chart data reaches the UI.
          </div>
        </div>
      </div>

      <ChartWorkspace />
    </div>
  );
}
