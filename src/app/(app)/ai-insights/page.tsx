import { AiInsightsHistory } from "@/features/terminal/components/ai-insights-history";
import { PageHero } from "@/features/terminal/components/page-hero";

export default function AiInsightsPage() {
  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="AI Insights"
        title="Mock model output rendered from stable contracts"
        description="The analysis pipeline now combines heuristics, indicators, volatility, and news sentiment, and can optionally refine outputs through the OpenAI API when credentials are present."
        badge="Hybrid AI"
      />
      <AiInsightsHistory />
    </div>
  );
}
