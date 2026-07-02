/** Read env vars with trim — avoids failures from trailing spaces in .env.local */
export function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function getConfig() {
  return {
    tavilyKey: env("TAVILY_API_KEY"),
    openaiKey: env("OPENAI_API_KEY"),
    geminiKey: env("GEMINI_API_KEY") || env("GOOGLE_GENERATIVE_AI_API_KEY"),
    llmProvider: env("LLM_PROVIDER") || "gemini",
    geminiModel: env("GEMINI_MODEL") || "gemini-2.5-flash",
  };
}
