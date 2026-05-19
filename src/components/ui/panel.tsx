import type { HTMLAttributes } from "react";

import { cn } from "@/utils/cn";

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export function Panel({
  className,
  elevated = false,
  ...props
}: PanelProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] p-5",
        elevated ? "surface-panel-strong panel-highlight" : "surface-panel",
        className,
      )}
      {...props}
    />
  );
}
