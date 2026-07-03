"use client";

import {
  Bookmark,
  DollarSign,
  Download,
  GitCompare,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  Split,
} from "lucide-react";

type LeftSidebarProps = {
  activeTab: string;
  savedReportsCount: number;
  recentQueries: string[];
  onNewSearch: () => void;
  onSetActiveTab: (tab: string) => void;
  onRunQuery: (query: string) => void;
  onExportMarkdown: () => void;
  onExportJSON: () => void;
};

export function LeftSidebar({
  activeTab,
  savedReportsCount,
  recentQueries,
  onNewSearch,
  onSetActiveTab,
  onRunQuery,
  onExportMarkdown,
  onExportJSON,
}: LeftSidebarProps) {
  const navButtonClass = (active: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all ${
      active
        ? "border-l-4 border-indigo-500 bg-slate-800/80 pl-1.5 text-white"
        : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
    }`;

  return (
    <aside
      className="flex h-full w-[256px] shrink-0 flex-col overflow-hidden bg-[#111827] text-slate-200 max-md:hidden"
      id="left-sidebar"
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-4 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg">
            <Layers className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold leading-tight tracking-wide text-white">
              Enterprise Software
            </h1>
            <h1 className="text-sm font-semibold leading-tight tracking-wide text-white">
              Intelligence
            </h1>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-indigo-400">
              AI RESEARCH AGENT
            </span>
          </div>
        </div>

        <div className="px-3 py-3">
          <button
            type="button"
            onClick={onNewSearch}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-indigo-700 active:scale-[0.98]"
            id="new-search-btn-left"
          >
            <Plus className="h-4 w-4" />
            New Search
          </button>
        </div>

        <nav className="space-y-0.5 px-2 py-1">
          <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            MAIN MENU
          </p>
          <button
            type="button"
            onClick={() => onSetActiveTab("dashboard")}
            className={navButtonClass(activeTab === "dashboard")}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onRunQuery("Compare enterprise pricing plans for top cloud suites")}
            className={navButtonClass(false)}
          >
            <DollarSign className="h-4 w-4 shrink-0" />
            Pricing
          </button>
          <button
            type="button"
            onClick={() => onRunQuery("Compare Salesforce vs HubSpot CRM for standard enterprises")}
            className={navButtonClass(false)}
          >
            <GitCompare className="h-4 w-4 shrink-0" />
            Comparisons
          </button>
          <button
            type="button"
            onClick={() =>
              onRunQuery("What are the best open source alternatives to Oracle Database?")
            }
            className={navButtonClass(false)}
          >
            <Split className="h-4 w-4 shrink-0" />
            Alternatives
          </button>
          <button
            type="button"
            onClick={() => onSetActiveTab("saved-reports")}
            className={`${navButtonClass(activeTab === "saved-reports")} justify-between`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Bookmark className="h-4 w-4 shrink-0" />
              Saved Reports
            </span>
            {savedReportsCount > 0 && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">
                {savedReportsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onRunQuery("List recent software research and licensing updates")}
            className={navButtonClass(false)}
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            Recent Chats
          </button>
        </nav>

        <div className="space-y-1 px-2 py-3">
          <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            RECENT QUERIES
          </p>
          <div className="space-y-0.5">
            {recentQueries.map((query) => (
              <button
                key={query}
                type="button"
                onClick={() => onRunQuery(query)}
                className="block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-400 transition-all hover:bg-slate-800/40 hover:text-slate-200"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="shrink-0 space-y-3 border-t border-slate-800 p-3">
        <div>
          <p className="mb-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
            EXPORT DATA
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onExportMarkdown}
              className="flex items-center justify-center gap-1 rounded border border-slate-700 bg-slate-800/40 py-1.5 text-xs font-medium text-slate-300 transition-all hover:bg-slate-800 hover:text-white"
            >
              <Download className="h-3 w-3" />
              Markdown
            </button>
            <button
              type="button"
              onClick={onExportJSON}
              className="flex items-center justify-center gap-1 rounded border border-slate-700 bg-slate-800/40 py-1.5 text-xs font-medium text-slate-300 transition-all hover:bg-slate-800 hover:text-white"
            >
              <Download className="h-3 w-3" />
              JSON
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-800/30 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-600 bg-slate-700 text-slate-200">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
                alt="Alex Chen"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0 text-left">
              <h4 className="truncate text-xs font-semibold leading-tight text-white">Alex Chen</h4>
              <p className="truncate text-[10px] leading-tight text-slate-400">Enterprise Plan</p>
            </div>
          </div>
          <button
            type="button"
            className="shrink-0 text-slate-400 transition-colors hover:text-white"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
