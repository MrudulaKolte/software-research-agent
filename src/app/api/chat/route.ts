import { generateResearch } from "@/lib/llm";
import { searchWeb } from "@/lib/tavily";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  message: z.string().min(1).max(4000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message } = bodySchema.parse(body);

    const results = await searchWeb(message);
    const sources = results.map((r) => ({
      title: r.title,
      url: r.url,
    }));

    const research = await generateResearch(message, results, sources);

    return NextResponse.json({ research, sources });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }

    const msg = error instanceof Error ? error.message : "Something went wrong";
    console.error("[chat]", msg);

    let friendly = msg;
    if (msg.includes("429") || msg.includes("quota") || msg.includes("Quota exceeded")) {
      friendly =
        "LLM quota exceeded on both OpenAI and Gemini. Add billing/credits, wait for rate limits to reset, or set LLM_PROVIDER=gemini in .env.local and restart npm run dev.";
    } else if (msg.includes("TAVILY_API_KEY")) {
      friendly = "Missing Tavily key. Add TAVILY_API_KEY to .env.local and restart npm run dev.";
    } else if (msg.includes("OPENAI_API_KEY") || msg.includes("GEMINI_API_KEY")) {
      friendly = "Missing LLM key. Add OPENAI_API_KEY or GEMINI_API_KEY to .env.local and restart.";
    }

    return NextResponse.json({ error: friendly }, { status: 500 });
  }
}
