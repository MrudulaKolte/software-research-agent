import { z } from "zod";

export const highlightSchema = z.object({
  title: z.string(),
  detail: z.string(),
});

export const comparisonSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  bestFor: z.string(),
});

export const planSchema = z.object({
  name: z.string(),
  description: z.string(),
  pricingNote: z.string(),
  url: z.union([z.string(), z.null()]).optional().transform((v) => v ?? undefined),
});

export const trustedLinkSchema = z.object({
  title: z.string(),
  url: z.string(),
  kind: z
    .enum(["official", "documentation", "pricing", "download", "support", "informational"])
    .catch("official"),
});

export const researchResponseSchema = z.object({
  summary: z.string(),
  highlights: z.array(highlightSchema).default([]),
  comparisons: z.array(comparisonSchema).optional(),
  plans: z.array(planSchema).optional(),
  trustedLinks: z.array(trustedLinkSchema).default([]),
});

export type Highlight = z.infer<typeof highlightSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
export type Plan = z.infer<typeof planSchema>;
export type TrustedLink = z.infer<typeof trustedLinkSchema>;
export type ResearchResponse = z.infer<typeof researchResponseSchema>;

export type Source = { title: string; url: string };

function unwrapNestedSummary(value: unknown): unknown {
  if (
    typeof value === "object" &&
    value !== null &&
    "summary" in value &&
    typeof (value as { summary?: unknown }).summary === "string"
  ) {
    const summaryText = (value as { summary: string }).summary.trim();
    if (summaryText.startsWith("{") || summaryText.startsWith("[")) {
      try {
        return unwrapNestedSummary(JSON.parse(summaryText));
      } catch {
        return value;
      }
    }
  }

  return value;
}

export function parseResearchResponse(raw: string): ResearchResponse {
  const trimmed = raw.trim();
  const jsonText = trimmed.startsWith("```")
    ? trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")
    : trimmed;

  const parsed = unwrapNestedSummary(JSON.parse(jsonText));
  return researchResponseSchema.parse(parsed);
}

export function fallbackResearchResponse(text: string, sources: Source[]): ResearchResponse {
  return {
    summary: text.trim() || "No response generated.",
    highlights: [],
    trustedLinks: sources.slice(0, 4).map((s) => ({
      title: s.title,
      url: s.url,
      kind: "official" as const,
    })),
  };
}
