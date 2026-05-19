import type { ReactNode } from "react";

import { Panel } from "@/components/ui/panel";
import { cn } from "@/utils/cn";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <Panel className={cn("border border-dashed border-white/10 bg-white/4", className)}>
      <div className="flex flex-col items-start gap-3">
        {icon ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-200">
            {icon}
          </div>
        ) : null}
        <div className="space-y-2">
          <h3 className="font-display text-base font-semibold text-slate-100">
            {title}
          </h3>
          <p className="text-sm leading-6 text-muted">{description}</p>
        </div>
      </div>
    </Panel>
  );
}
