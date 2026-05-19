"use client";

import { Activity, ChevronRight, Layers3, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { assetClassShortcuts, navItems } from "@/features/terminal/data/mock-terminal";
import { useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";
import { assetClassLabels } from "@/utils/constants";
import { cn } from "@/utils/cn";

interface SidebarContentProps {
  onNavigate?: () => void;
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const selectedInstrument = useSelectedInstrument();
  const assetClassFilter = useUiStore((state) => state.assetClassFilter);
  const setAssetClassFilter = useUiStore((state) => state.setAssetClassFilter);

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="space-y-4">
        <div className="surface-panel-strong rounded-[1.8rem] p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
                FlowbitX
              </p>
              <p className="mt-2 font-display text-xl font-semibold text-slate-100">
                Multi-Asset Terminal
              </p>
            </div>
            <div className="rounded-2xl bg-cyan-300/12 p-3 text-cyan-300">
              <Layers3 className="size-5" />
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Unified market data, indicator-driven charting, and AI analysis across asset classes.
          </p>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                {...(onNavigate ? { onClick: onNavigate } : {})}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-3 transition",
                  isActive
                    ? "surface-panel-strong text-slate-100"
                    : "surface-panel text-slate-300 hover:text-slate-100",
                )}
              >
                <div>
                  <p className="font-display text-sm font-semibold">{item.label}</p>
                  <p className="text-xs text-muted">{item.description}</p>
                </div>
                <ChevronRight className="size-4 text-muted" />
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="surface-panel rounded-[1.8rem] p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Asset classes
          </h2>
          <ShieldCheck className="size-4 text-cyan-300" />
        </div>
        <div className="space-y-3">
          {assetClassShortcuts.map((item) => (
            <button
              key={item.assetClass}
              type="button"
              onClick={() =>
                setAssetClassFilter(assetClassFilter === item.assetClass ? "all" : item.assetClass)
              }
              className={cn(
                "w-full rounded-2xl border px-3 py-3 text-left transition",
                assetClassFilter === item.assetClass
                  ? "border-cyan-300/22 bg-cyan-300/8"
                  : "border-white/6 bg-white/3 hover:bg-white/5",
              )}
            >
              <p className="font-display text-sm font-semibold text-slate-100">
                {assetClassLabels[item.assetClass]}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">{item.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="surface-panel mt-auto rounded-[1.8rem] p-4">
        <div className="mb-4 flex items-center gap-3">
          <Activity className="size-4 text-emerald-300" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Terminal focus
            </p>
            <p className="font-display text-sm font-semibold text-slate-100">
              {selectedInstrument?.symbol}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/6 bg-white/4 px-3 py-3">
          <p className="font-display text-sm font-semibold text-slate-100">
            {selectedInstrument?.name}
          </p>
          <p className="mt-1 text-xs text-muted">{selectedInstrument?.description}</p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[292px] px-4 py-4 lg:block">
      <div className="surface-overlay h-full rounded-[2rem] border border-white/6 p-3">
        <SidebarContent />
      </div>
    </aside>
  );
}
