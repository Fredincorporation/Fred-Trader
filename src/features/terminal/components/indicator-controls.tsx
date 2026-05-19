"use client";

import { ActivitySquare, AreaChart, ChartBar, Radar } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { GlassButton } from "@/components/ui/glass-button";
import { useUiStore } from "@/store/ui-store";

const indicatorButtons: Array<{
  key: "ema" | "sma" | "bollingerBands" | "rsi" | "macd" | "volume" | "supportResistance";
  label: string;
  icon: typeof AreaChart;
}> = [
  { key: "ema", label: "EMA", icon: AreaChart },
  { key: "sma", label: "SMA", icon: AreaChart },
  { key: "bollingerBands", label: "Bands", icon: Radar },
  { key: "rsi", label: "RSI", icon: ActivitySquare },
  { key: "macd", label: "MACD", icon: ChartBar },
  { key: "volume", label: "Volume", icon: ChartBar },
  { key: "supportResistance", label: "S/R", icon: Radar },
];

export function IndicatorControls() {
  const indicators = useUiStore((state) => state.indicators);
  const toggleIndicator = useUiStore((state) => state.toggleIndicator);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="info">Indicators</Badge>
      {indicatorButtons.map((item) => {
        const Icon = item.icon;
        const enabled = indicators[item.key];

        return (
          <GlassButton
            key={item.key}
            variant={enabled ? "primary" : "ghost"}
            className="h-10 px-3 text-xs"
            onClick={() => toggleIndicator(item.key)}
          >
            <Icon className="size-3.5" />
            {item.label}
          </GlassButton>
        );
      })}
    </div>
  );
}
