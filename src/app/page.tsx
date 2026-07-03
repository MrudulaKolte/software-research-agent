"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, BookmarkCheck, Loader2, Search, Send, Trash2 } from "lucide-react";
import { AssistantResponse } from "@/components/AssistantResponse";
import { LeftSidebar } from "@/components/shell/LeftSidebar";
import { RightSidebar } from "@/components/shell/RightSidebar";
import { TopHeader } from "@/components/shell/TopHeader";
import {
  defaultProductInfo,
  matchProductFromQuery,
  researchToProductInfo,
  type ProductInfo,
} from "@/lib/product-info";
import type { ResearchResponse, Source } from "@/lib/research";

type Message =
  | { role: "user"; text: string }
  | { role: "assistant"; research: ResearchResponse; sources: Source[]; query: string };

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

const DEFAULT_RECENT_QUERIES = [
  "Microsoft 365 Licensing",
  "Oracle Database",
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
  const [activeTab, setActiveTab] = useState("dashboard");
  const [productInfo, setProductInfo] = useState<ProductInfo>(defaultProductInfo);
  const [savedReports, setSavedReports] = useState<ProductInfo[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("saved_software_reports");
    if (!saved) return [];
    try {
      return JSON.parse(saved) as ProductInfo[];
    } catch {
      return [];
    }
  });
  const [recentQueries, setRecentQueries] = useState<string[]>(DEFAULT_RECENT_QUERIES);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("theme") === "dark";
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setKeyStatus(data))
      .catch(() => setKeyStatus(null));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem("saved_software_reports", JSON.stringify(savedReports));
  }, [savedReports]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const keysReady =
    keyStatus?.keys.TAVILY_API_KEY &&
    (keyStatus.keys.OPENAI_API_KEY || keyStatus.keys.GEMINI_API_KEY);

  function handleNewSearch() {
    setMessages([]);
    setInput("");
    setError("");
    setProductInfo(defaultProductInfo);
    setActiveTab("dashboard");
  }

  function addRecentQuery(query: string) {
    setRecentQueries((current) => {
      const next = [query, ...current.filter((item) => item !== query)];
      return next.slice(0, 8);
    });
  }

  async function submitQuery(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setInput("");
    setError("");
    setActiveTab("dashboard");
    addRecentQuery(trimmed);

    const matched = matchProductFromQuery(trimmed);
    if (matched) setProductInfo(matched);

    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      const research = data.research as ResearchResponse;
      setMessages((m) => [
        ...m,
        { role: "assistant", research, sources: data.sources || [], query: trimmed },
      ]);
      setProductInfo(researchToProductInfo(research, trimmed));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await submitQuery(input);
  }

  function handleSaveToReport() {
    if (savedReports.some((report) => report.productName === productInfo.productName)) {
      alert(`${productInfo.productName} is already saved to reports.`);
      return;
    }
    setSavedReports((current) => [...current, productInfo]);
    alert(`Successfully saved ${productInfo.productName} to reports.`);
  }

  function handleRemoveReport(productName: string) {
    setSavedReports((current) => current.filter((report) => report.productName !== productName));
  }

  function handleToggleTheme() {
    setIsDark((current) => !current);
  }

  function handleExportMarkdown() {
    if (messages.length === 0) {
      alert("No research notes to export yet. Try running some software searches first!");
      return;
    }

    const header = `# Software Intelligence Briefing - ${productInfo.productName}\nGenerated on ${new Date().toLocaleDateString()}\n\n`;
    const body = messages
      .map((message) => {
        if (message.role === "user") {
          return `### User Inquiry\n\n${message.text}\n\n---\n`;
        }
        return `### Research Analyst Answer\n\n${message.research.summary}\n\n---\n`;
      })
      .join("\n");

    const blob = new Blob([header + body], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Software_Briefing_${productInfo.productName.replace(/\s+/g, "_")}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJSON() {
    const dataStr = JSON.stringify(
      {
        productDetails: productInfo,
        researchSession: messages,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Software_Briefing_${productInfo.productName.replace(/\s+/g, "_")}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex h-dvh w-full max-w-full overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-100">
      <LeftSidebar
        activeTab={activeTab}
        savedReportsCount={savedReports.length}
        recentQueries={recentQueries}
        onNewSearch={handleNewSearch}
        onSetActiveTab={setActiveTab}
        onRunQuery={submitQuery}
        onExportMarkdown={handleExportMarkdown}
        onExportJSON={handleExportJSON}
      />

      <main
        className="flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-950"
        id="center-main-panel"
      >
        <TopHeader
          isOnline={!!keysReady}
          isDark={isDark}
          onExportMarkdown={handleExportMarkdown}
          onNewSearch={handleNewSearch}
          onToggleTheme={handleToggleTheme}
        />

        {activeTab === "saved-reports" ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4 text-left sm:p-6">
            <div className="mx-auto w-full max-w-3xl space-y-5">
              <div>
                <h3 className="text-2xl font-bold text-slate-800">Saved Software Reports</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage and review your saved enterprise software reports and comparison
                  benchmarks.
                </p>
              </div>

              {savedReports.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
                  <div className="rounded-full bg-slate-50 p-4 text-slate-400">
                    <BookmarkCheck className="h-10 w-10" />
                  </div>
                  <h4 className="mt-4 text-base font-semibold text-slate-800">
                    No reports saved yet
                  </h4>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Inquire about enterprise tools in the dashboard and click &quot;Save to
                    Report&quot; in the right sidebar to build your repository here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("dashboard")}
                    className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    Go to Search Dashboard
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {savedReports.map((report) => (
                    <div
                      key={report.productName}
                      className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => handleRemoveReport(report.productName)}
                        className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                        title="Delete saved report"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="mb-4 flex gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-sm font-bold text-slate-600">
                          {report.vendorName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800">{report.productName}</h4>
                          <p className="text-xs text-slate-500">by {report.vendorName}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-3 text-xs">
                        <div>
                          <span className="text-slate-400">Category</span>
                          <p className="mt-0.5 font-semibold text-slate-700">{report.category}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">Starting Price</span>
                          <p className="mt-0.5 font-semibold text-slate-700">
                            {report.startingPrice}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400">Deployment</span>
                          <p className="mt-0.5 font-semibold text-slate-700">{report.deployment}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">Compliance</span>
                          <p className="mt-0.5 font-semibold text-slate-700">ISO, SOC 2, GDPR</p>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setProductInfo(report);
                            setActiveTab("dashboard");
                          }}
                          className="flex-1 rounded-lg border border-slate-200 bg-slate-50 py-2 text-center text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                        >
                          Load in Sidebar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            submitQuery(
                              `Give me a detailed compliance audit and fact sheet for ${report.productName} by ${report.vendorName}`
                            )
                          }
                          className="flex-1 rounded-lg bg-indigo-600 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                        >
                          Run Deep Inquiry
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-5 sm:py-5">
              {messages.length === 0 ? (
                <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center pt-4 text-center animate-fade-in sm:pt-6">
                  <h3 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-3xl">
                    Software Research Agent
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Ask about enterprise software. The agent searches the web and returns
                    structured, interactive answers with comparisons, plans, and trusted official
                    links.
                  </p>

                  {keyStatus && !keysReady && (
                    <div className="mt-4 max-w-lg rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-800">
                      Missing keys in <code className="rounded bg-white/70 px-1">.env.local</code>.
                      Add TAVILY_API_KEY plus OPENAI_API_KEY or GEMINI_API_KEY, then restart{" "}
                      <code className="rounded bg-white/70 px-1">npm run dev</code>.
                    </div>
                  )}

                  <div className="relative mt-6 flex h-64 w-full max-w-md flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-[#0b0f19] p-6 shadow-2xl sm:mt-8 sm:h-72 sm:max-w-lg sm:p-8">
                    <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] opacity-40 [background-size:16px_16px]" />
                    <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border border-cyan-500/10 bg-cyan-500/5 blur-3xl" />
                    <div
                      className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border border-cyan-500/20"
                      style={{ animationDuration: "20s" }}
                    />
                    <div
                      className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border border-dashed border-indigo-500/30"
                      style={{ animationDuration: "10s" }}
                    />

                    <div className="relative z-10 m-auto text-center">
                      <h4 className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-cyan-400 bg-clip-text font-mono text-2xl font-extrabold uppercase tracking-[0.2em] text-transparent">
                        RESEARCH
                      </h4>
                      <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.4em] text-indigo-400">
                        RESEARCH INTERFACE
                      </p>
                    </div>

                    <div className="relative z-10 flex w-full flex-col gap-2">
                      {EXAMPLES.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => submitQuery(example)}
                          className="truncate rounded-xl border border-slate-700/60 bg-slate-900/80 px-4 py-2 text-center text-xs text-slate-300 shadow backdrop-blur-sm transition-all hover:bg-slate-800 hover:text-white"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto w-full max-w-2xl space-y-5 text-left">
                  {messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex min-w-0 gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-sm">
                          <Bot className="h-5 w-5" />
                        </div>
                      )}

                      <div
                        className={`flex min-w-0 max-w-[85%] flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-[10px] font-semibold text-slate-400">
                            {msg.role === "user" ? "You" : "Research Analyst"}
                          </span>
                        </div>

                        {msg.role === "user" ? (
                          <div className="rounded-2xl rounded-tr-xs bg-indigo-600 px-5 py-4 text-sm leading-relaxed text-white shadow-xs">
                            {msg.text}
                          </div>
                        ) : (
                          <div className="min-w-0 w-full">
                            <AssistantResponse data={msg.research} sources={msg.sources} />
                          </div>
                        )}
                      </div>

                      {msg.role === "user" && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 font-bold text-slate-600 shadow-xs">
                          <img
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
                            alt="User"
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start gap-4">
                      <div className="flex h-9 w-9 animate-pulse items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-sm">
                        <Bot className="h-5 w-5 animate-bounce" />
                      </div>
                      <div className="flex flex-col">
                        <span className="mb-1 text-[10px] font-semibold text-slate-400">
                          Searching web and building your report…
                        </span>
                        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
                          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                          <span className="text-sm font-medium text-slate-500">
                            Gathering compliance data, pricing plans, and vendor facts…
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
                      {error}
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900 sm:p-4">
              <div className="mx-auto w-full max-w-2xl">
                <form
                  onSubmit={onSubmit}
                  className="relative flex min-w-0 items-center rounded-2xl border border-slate-200 bg-white py-2 pl-4 pr-2 shadow-md transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:focus-within:border-indigo-400"
                >
                  <Search className="mr-2 h-5 w-5 shrink-0 text-slate-400" />
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about software, pricing, or comparisons…"
                    disabled={loading}
                    className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-0 dark:text-slate-100 dark:placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md transition-colors hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <div className="mt-1.5 text-center">
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    {keysReady
                      ? `Provider: ${keyStatus?.LLM_PROVIDER} · Web search enabled`
                      : "Configure API keys in .env.local to enable research"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <RightSidebar productInfo={productInfo} onSaveToReport={handleSaveToReport} />
    </div>
  );
}
