import Link from "next/link";
import { Compass } from "lucide-react";

import { GlassButton } from "@/components/ui/glass-button";
import { Panel } from "@/components/ui/panel";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Panel elevated className="w-full max-w-xl rounded-[2rem] p-8 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-cyan-300/12 text-cyan-300">
          <Compass className="size-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-slate-100">
          Market not found
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          The requested instrument route is outside the Phase 1 registry. Head back to the dashboard and pick a supported market from search or the watchlist.
        </p>
        <div className="mt-6">
          <Link href="/">
            <GlassButton variant="primary">Return to dashboard</GlassButton>
          </Link>
        </div>
      </Panel>
    </div>
  );
}
