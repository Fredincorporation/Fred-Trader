"use client";

import { X } from "lucide-react";

import { SidebarContent } from "@/components/layout/sidebar";
import { GlassButton } from "@/components/ui/glass-button";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/utils/cn";

export function MobileSidebar() {
  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
  const closeSidebar = useUiStore((state) => state.closeSidebar);

  return (
    <div
      className={cn(
        "fixed inset-0 z-40 transition lg:hidden",
        isSidebarOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-slate-950/55 transition",
          isSidebarOpen ? "opacity-100" : "opacity-0",
        )}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "surface-overlay absolute inset-y-0 left-0 w-[88vw] max-w-[320px] border-r border-white/8 p-4 transition duration-300",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-4 flex justify-end">
          <GlassButton
            className="w-11 rounded-full px-0"
            aria-label="Close sidebar"
            onClick={closeSidebar}
          >
            <X className="size-4" />
          </GlassButton>
        </div>
        <SidebarContent onNavigate={closeSidebar} />
      </aside>
    </div>
  );
}
