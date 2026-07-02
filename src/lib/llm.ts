import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { getConfig } from "@/lib/env";
import {
  fallbackResearchResponse,
  parseResearchResponse,
  type ResearchResponse,
  type Source,
} from "@/lib/research";

const SYSTEM_PROMPT = `You are an enterprise software research assistant. Answer using ONLY the web search results provided.

Return valid JSON (no markdown fences) matching this schema:
{
  "summary": "2-4 sentence overview answering the question directly",
  "highlights": [
    { "title": "Short label", "detail": "1-2 sentences of factual detail" }
  ],
  "comparisons": [
    {
      "name": "Product or approach name",
      "tagline": "One-line positioning",
      "pros": ["benefit 1", "benefit 2"],
      "cons": ["drawback 1"],
      "bestFor": "Who should choose this"
    }
  ],
  "plans": [
    {
      "name": "Plan or edition name",
      "description": "What it includes",
      "pricingNote": "Pricing model or range from search results; say 'Contact vendor' if unknown",
      "url": "optional official pricing URL"
    }
  ],
  "trustedLinks": [
    { "title": "Link label", "url": "https://...", "kind": "official|documentation|pricing|download|support" }
  ]
}

Rules:
- Use ONLY facts from the search results. Do not invent pricing, features, or URLs.
- Include 3-6 highlights covering purpose, core functionality, industry focus, deployment, and innovation when relevant.
- Include comparisons when the question involves alternatives (e.g. PeopleSoft vs Workday, cloud vs on-prem). Otherwise include 2-3 related product or deployment options found in results.
- Include plans when pricing, editions, licensing, or subscription tiers appear in results. Otherwise include a plan entry noting that Oracle enterprise pricing is typically custom/contact sales.
- trustedLinks: prefer official vendor domains (oracle.com, salesforce.com, etc.), documentation, and authenticated download/pricing pages from search results. Include 3-6 links.
- If information is missing, say so in summary or pricingNote — never guess.
- Do NOT duplicate the raw source list; curated trustedLinks only.
- Return the JSON object directly — do not nest JSON inside the summary field.`;

function buildUserPrompt(
  question: string,
  results: { title: string; url: string; content: string }[]
): string {
  const context = results
    .map(
      (r, i) =>
        `[${i + 1}] ${r.title}\nURL: ${r.url}\n${r.content.slice(0, 1200)}`
    )
    .join("\n\n---\n\n");

  return `Question: ${question}

Search results:
${context || "(No results found)"}`;
}

export async function generateResearch(
  question: string,
  results: { title: string; url: string; content: string }[],
  sources: Source[]
): Promise<ResearchResponse> {
  const { llmProvider, openaiKey, geminiKey } = getConfig();
  const userPrompt = buildUserPrompt(question, results);

  let raw = "";

  if (llmProvider === "gemini") {
    raw = await generateWithGemini(userPrompt, geminiKey);
  } else {
    try {
      raw = await generateWithOpenAI(userPrompt, openaiKey);
    } catch (openAiError) {
      if (!geminiKey) throw openAiError;
      console.warn("OpenAI failed, trying Gemini:", openAiError);
      raw = await generateWithGemini(userPrompt, geminiKey);
    }
  }

  try {
    return parseResearchResponse(raw);
  } catch (parseError) {
    console.warn("Failed to parse structured response, using fallback:", parseError);
    return fallbackResearchResponse(raw, sources);
  }
}

async function generateWithOpenAI(userPrompt: string, apiKey: string): Promise<string> {
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set in .env.local");

  const client = new OpenAI({ apiKey });
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.2,
    response_format: { type: "json_object" },
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

const GEMINI_FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite"];

async function generateWithGemini(userPrompt: string, apiKey: string): Promise<string> {
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set in .env.local");

  const { geminiModel } = getConfig();
  const models = [geminiModel, ...GEMINI_FALLBACK_MODELS.filter((m) => m !== geminiModel)];

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;

  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      });
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
      });
      const text = result.response.text()?.trim();
      if (text) return text;
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("404") || msg.includes("not found")) continue;
      console.warn(`Gemini model ${modelName} failed:`, error);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All Gemini models failed");
}
