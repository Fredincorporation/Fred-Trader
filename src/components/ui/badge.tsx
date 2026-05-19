import type { HTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type BadgeTone = "positive" | "negative" | "neutral" | "info";

const toneStyles: Record<BadgeTone, string> = {
  positive: "bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/20",
  negative: "bg-rose-400/12 text-rose-300 ring-1 ring-rose-400/20",
  neutral: "bg-white/8 text-slate-200 ring-1 ring-white/10",
  info: "bg-cyan-400/12 text-cyan-300 ring-1 ring-cyan-400/20",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  className,
  tone = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
        toneStyles[tone],
        className,
      )}
      {...props}
    />
  );
}
