"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";

const events = [
  {
    id: "nfp",
    name: "Non-Farm Payrolls",
    region: "US",
    timeUtc: "2026-06-05T12:30:00Z",
    impact: "High",
    assetTags: ["USD", "Equities", "Bonds"],
  },
  {
    id: "cpi",
    name: "US CPI Release",
    region: "US",
    timeUtc: "2026-06-10T12:30:00Z",
    impact: "High",
    assetTags: ["USD", "Gold", "Bonds"],
  },
  {
    id: "fomc",
    name: "FOMC Rate Decision",
    region: "US",
    timeUtc: "2026-06-12T18:00:00Z",
    impact: "High",
    assetTags: ["USD", "Equities", "Rates"],
  },
  {
    id: "ecb",
    name: "ECB Monetary Policy",
    region: "EU",
    timeUtc: "2026-06-15T12:15:00Z",
    impact: "High",
    assetTags: ["EUR", "Rates", "Equities"],
  },
  {
    id: "boe",
    name: "BoE Rate Decision",
    region: "UK",
    timeUtc: "2026-06-18T11:00:00Z",
    impact: "High",
    assetTags: ["GBP", "Rates", "Equities"],
  },
];

function getCountdown(target: Date, now: Date) {
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

export function EconomicCalendarPanel() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const upcoming = useMemo(
    () =>
      events
        .map((event) => ({ ...event, date: new Date(event.timeUtc) }))
        .filter((event) => event.date > now)
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [now],
  );

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Economic Calendar"
          description="High-impact macro events and asset relevance across global markets."
        />
        <div className="rounded-2xl bg-white/6 p-3 text-slate-200">
          <CalendarDays className="size-4" />
        </div>
      </div>

      <div className="space-y-4">
        {upcoming.slice(0, 5).map((event) => (
          <div key={event.id} className="rounded-2xl border border-white/6 bg-white/4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-100">{event.name}</p>
                <p className="text-xs text-muted">{event.region} · {event.date.toUTCString()}</p>
              </div>
              <Badge tone="info">{event.impact}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
              {event.assetTags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-200">
              <div className="inline-flex items-center gap-1 text-cyan-300">
                <Clock3 className="size-3" /> Next high-impact event
              </div>
              <span>{getCountdown(event.date, now)}</span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
