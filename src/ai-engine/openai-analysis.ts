import OpenAI from "openai";

import { serverEnv } from "@/lib/env";
import type { AnalysisContext, AnalysisResult } from "@/types";

export async function refineAnalysisWithOpenAI(
  context: AnalysisContext,
  fallback: AnalysisResult,
): Promise<AnalysisResult> {
  if (!serverEnv.OPENAI_API_KEY) {
    return fallback;
  }

  const client = new OpenAI({
    apiKey: serverEnv.OPENAI_API_KEY,
  });

  const response = await client.responses.create({
    model: serverEnv.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text:
              "You are an institutional multi-asset market analyst. Return valid JSON only with fields signal, confidence, bias, risk, summary, reasoning.",
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: JSON.stringify({
              instrument: context.instrument,
              quote: context.quote,
              indicators: context.indicators,
              marketTrend: context.marketTrend,
              volatility: context.volatility,
              newsSentiment: context.newsSentiment,
              headlines: context.headlines,
              fallback,
            }),
          },
        ],
      },
    ],
  });

  try {
    const parsed = JSON.parse(response.output_text) as {
      signal?: AnalysisResult["signal"];
      confidence?: number;
      bias?: AnalysisResult["bias"];
      risk?: AnalysisResult["risk"];
      summary?: string;
      reasoning?: string[];
    };

    return {
      ...fallback,
      signal: parsed.signal ?? fallback.signal,
      confidence: parsed.confidence ?? fallback.confidence,
      bias: parsed.bias ?? fallback.bias,
      risk: parsed.risk ?? fallback.risk,
      summary: parsed.summary ?? fallback.summary,
      reasoning: Array.isArray(parsed.reasoning) ? parsed.reasoning : fallback.reasoning,
    };
  } catch {
    return fallback;
  }
}
