"use client";

import { FormEvent, useEffect, useState } from "react";
import { AssistantResponse } from "@/components/AssistantResponse";
import type { ResearchResponse, Source } from "@/lib/research";

type Message =
  | { role: "user"; text: string }
  | { role: "assistant"; research: ResearchResponse; sources: Source[] };

type KeyStatus = {
  ok: boolean;
  keys: Record<string, boolean>;
  LLM_PROVIDER: string;
};

const EXAMPLES = [
  "Tell me about PeopleSoft in Oracle",
  "Compare Salesforce vs HubSpot for CRM",
  "What ServiceNow pricing plans are available?",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [keyStatus, setKeyStatus] = useState<KeyStatus | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setKeyStatus(data))
      .catch(() => setKeyStatus(null));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setInput("");
    setError("");
    setMessages((m) => [...m, { role: "user", text: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setMessages((m) => [
        ...m,
        { role: "assistant", research: data.research, sources: data.sources || [] },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function askExample(example: string) {
    setInput(example);
  }

  const keysReady =
    keyStatus?.keys.TAVILY_API_KEY &&
    (keyStatus.keys.OPENAI_API_KEY || keyStatus.keys.GEMINI_API_KEY);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-white">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Software Research Agent
          </h1>
          <p className="mt-2 text-slate-600">
            Ask about enterprise software. The agent searches the web and returns structured,
            interactive answers with comparisons, plans, and trusted official links.
          </p>

          {keyStatus && (
            <div
              className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                keysReady
                  ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
              }`}
            >
              {keysReady ? (
                <span>
                  API keys detected. Provider: <strong>{keyStatus.LLM_PROVIDER}</strong>
                </span>
              ) : (
                <span>
                  Missing keys in <code className="rounded bg-white/70 px-1">.env.local</code>.
                  Add TAVILY_API_KEY plus OPENAI_API_KEY or GEMINI_API_KEY, then restart{" "}
                  <code className="rounded bg-white/70 px-1">npm run dev</code>.
                </span>
              )}
            </div>
          )}
        </header>

        <div className="mb-6 min-h-[360px] space-y-6">
          {messages.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6">
              <p className="text-sm font-medium text-slate-700">Try an example</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => askExample(example)}
                    className="rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i}>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {msg.role === "user" ? "You" : "Agent"}
              </div>

              {msg.role === "user" ? (
                <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-sm">
                  {msg.text}
                </div>
              ) : (
                <AssistantResponse data={msg.research} sources={msg.sources} />
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
              Searching the web and building your report…
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={onSubmit}
          className="sticky bottom-4 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-slate-200"
        >
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about software, pricing, or comparisons…"
              disabled={loading}
              className="flex-1 rounded-xl border-0 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
