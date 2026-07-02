import { getConfig } from "@/lib/env";
import { NextResponse } from "next/server";

export async function GET() {
  const { tavilyKey, openaiKey, geminiKey, llmProvider } = getConfig();

  return NextResponse.json({
    ok: true,
    keys: {
      TAVILY_API_KEY: Boolean(tavilyKey),
      OPENAI_API_KEY: Boolean(openaiKey),
      GEMINI_API_KEY: Boolean(geminiKey),
    },
    LLM_PROVIDER: llmProvider,
    hint: "Restart npm run dev after editing .env.local",
  });
}
