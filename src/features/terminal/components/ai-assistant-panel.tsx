"use client";

import { useMemo, useState } from "react";
import { MessageSquare, Sparkles } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";

const prompts = [
  "Analyze EUR/USD",
  "Explain today's market",
  "Why is gold moving?",
  "Find bullish setups",
  "Summarize watchlist",
  "Generate trade opportunities",
];

const responses: Record<string, string> = {
  "Analyze EUR/USD":
    "EUR/USD remains range-bound ahead of the next US CPI print. Trend strength is moderate, with support near 1.0780 and resistance at 1.0875.",
  "Explain today's market":
    "Markets are pricing elevated macro risk following central bank commentary. The dollar bias is firm, while risk sentiment remains cautious.",
  "Why is gold moving?":
    "Gold is reacting to weaker US real yields and safe-haven flows as rates remain uncertain. Watch dollar strength and CPI positioning.",
  "Find bullish setups":
    "Focus on USD/JPY and copper. Look for momentum breakouts and macro-backed support with favorable risk/reward.",
  "Summarize watchlist":
    "Your watchlist shows mixed direction: crypto is leading, FX is consolidating, and equities are holding range support ahead of later macro events.",
  "Generate trade opportunities":
    "The most compelling trades are those aligned with strong session overlap and macro catalysts. Seek setups with clear structure and intraday support zones.",
};

export function AiAssistantPanel() {
  const defaultPrompt = prompts[0] as string;
  const [active, setActive] = useState<string>(defaultPrompt);
  const [message, setMessage] = useState<string>(responses[defaultPrompt] ?? "");

  const handlePrompt = (prompt: string) => {
    setActive(prompt);
    setMessage(responses[prompt] ?? "");
  };

  const summary = useMemo(
    () => `${message} This is not financial advice; it is a trading insight delivered for workflow context.`,
    [message],
  );

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="AI Trading Assistant"
          description="Instant analyst-style prompts for workflow decisions and market commentary."
        />
        <div className="rounded-2xl bg-cyan-300/12 p-3 text-cyan-300">
          <Sparkles className="size-4" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handlePrompt(prompt)}
            className={`rounded-2xl border px-3 py-2 text-left text-sm transition ${
              active === prompt
                ? "border-cyan-300 bg-cyan-300/10 text-slate-50"
                : "border-white/10 bg-white/5 text-slate-200 hover:border-cyan-300/40 hover:bg-cyan-300/5"
            }`}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/4 p-5 text-sm text-slate-100">
        <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted">
          <MessageSquare className="size-4" />
          AI insight preview
        </div>
        <p>{summary}</p>
      </div>
    </Panel>
  );
}
