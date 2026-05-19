import type { ReactNode } from "react";

import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { RightRail } from "@/components/layout/right-rail";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <Sidebar />
      <MobileSidebar />

      <div className="lg:pl-[292px]">
        <TopBar />

        <div className="px-4 pb-6 lg:px-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <main>{children}</main>
            <RightRail />
          </div>
        </div>
      </div>
    </div>
  );
}
