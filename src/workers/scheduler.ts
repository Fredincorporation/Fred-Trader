import { runDailyAnalysis } from "./daily-analysis";
import { runNewsIngest } from "./news-ingest";
import { serverEnv } from "@/lib/env";

const DAILY_HOUR_UTC = Number(process.env.DAILY_ANALYSIS_HOUR_UTC ?? 14); // default 14:00 UTC

function msUntilNextRun(hourUtc: number) {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hourUtc, 0, 0));
  if (next.getTime() <= now.getTime()) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return next.getTime() - now.getTime();
}

export function startScheduler() {
  console.info(`Starting scheduler: daily analysis at ${DAILY_HOUR_UTC}:00 UTC`);
  console.info(`Starting scheduler: hourly news ingest`);
  async function scheduleOnce() {
    const wait = msUntilNextRun(DAILY_HOUR_UTC);
    console.info(`Next run in ${Math.round(wait / 1000 / 60)} minutes`);
    setTimeout(async () => {
      try {
        await runDailyAnalysis();
      } catch (err) {
        console.error("Daily analysis run failed:", err);
      } finally {
        // schedule the next run
        scheduleOnce();
      }
    }, wait);
  }
  // schedule hourly news ingest
  setInterval(async () => {
    try {
      await runNewsIngest();
    } catch (err) {
      console.error("Hourly news ingest failed:", err);
    }
  }, 1000 * 60 * 60);
  scheduleOnce();
}

// Run scheduler if executed directly
if (require.main === module) {
  startScheduler();
}
