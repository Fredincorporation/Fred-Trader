"use client";

import { useEffect, useMemo, useState } from "react";
import { Globe2, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";

const sessions = [
  { name: "Sydney", openUtc: 22, closeUtc: 7, label: "ASIA" },
  { name: "Tokyo", openUtc: 0, closeUtc: 9, label: "ASIA" },
  { name: "London", openUtc: 8, closeUtc: 17, label: "EU" },
  { name: "New York", openUtc: 13, closeUtc: 22, label: "US" },
];

function getSessionStatus(hour: number, session: typeof sessions[number]) {
  const opens = session.openUtc;
  const closes = session.closeUtc;
  if (opens < closes) {
    return hour >= opens && hour < closes ? "open" : "closed";
  }
  return hour >= opens || hour < closes ? "open" : "closed";
}

function getCountdown(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

export function MarketSessionTracker() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const utcHour = now.getUTCHours();

  const details = useMemo(
    () =>
      sessions.map((session) => {
        const status = getSessionStatus(utcHour, session);
        const closes = session.closeUtc;
        const opens = session.openUtc;
        let minutesLeft = 0;
        if (status === "open") {
          const end = new Date(now);
          end.setUTCHours(closes, 0, 0, 0);
          if (session.openUtc > session.closeUtc) {
            if (utcHour < closes) {
              // closes today
            } else {
              end.setUTCDate(end.getUTCDate() + 1);
            }
          } else if (utcHour >= closes) {
            end.setUTCDate(end.getUTCDate() + 1);
          }
          minutesLeft = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 60000));
        } else {
          const nextOpen = new Date(now);
          nextOpen.setUTCHours(opens, 0, 0, 0);
          if (utcHour >= opens && utcHour < closes && opens < closes) {
            // noop
          } else if (session.openUtc <= session.closeUtc && utcHour >= closes) {
            nextOpen.setUTCDate(nextOpen.getUTCDate() + 1);
          } else if (session.openUtc > session.closeUtc && utcHour >= closes && utcHour < opens) {
            // remaining until open today
          } else if (session.openUtc > session.closeUtc && utcHour >= opens) {
            nextOpen.setUTCDate(nextOpen.getUTCDate() + 1);
          }
          minutesLeft = Math.max(0, Math.floor((nextOpen.getTime() - now.getTime()) / 60000));
        }

        return {
          ...session,
          status,
          countdown: getCountdown(minutesLeft),
        };
      }),
    [now, utcHour],
  );

  const activeCount = details.filter((session) => session.status === "open").length;

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Market Session Tracker"
          description="Real-time global session status and overlap windows for institutional trading workflows."
        />
        <div className="rounded-2xl bg-white/6 p-3 text-slate-200">
          <Globe2 className="size-4" />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3 text-sm text-muted">
        <span>UTC time: {now.toUTCString().slice(17, 25)}</span>
        <Badge tone={activeCount > 0 ? "positive" : "negative"}>
          {activeCount} active session{activeCount !== 1 ? "s" : ""}
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {details.map((session) => (
          <div
            key={session.name}
            className={`rounded-2xl border p-4 ${
              session.status === "open"
                ? "border-emerald-400/20 bg-emerald-400/6"
                : "border-white/10 bg-white/5"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-100">{session.name}</p>
                <p className="text-xs text-muted">{session.label}</p>
              </div>
              <Badge tone={session.status === "open" ? "positive" : "neutral"}>
                {session.status.toUpperCase()}
              </Badge>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-slate-200">
              <span>UTC {session.openUtc}:00–{session.closeUtc}:00</span>
              <span>{session.countdown}</span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
