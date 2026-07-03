"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Comparison, Plan, ResearchResponse, Source, TrustedLink } from "@/lib/research";

type Tab = "overview" | "compare" | "plans" | "links";

const LINK_KIND_LABELS: Record<TrustedLink["kind"], string> = {
  official: "Official",
  documentation: "Docs",
  pricing: "Pricing",
  download: "Download",
  support: "Support",
  informational: "Guide",
};

const LINK_KIND_STYLES: Record<TrustedLink["kind"], string> = {
  official: "bg-slate-900 text-white",
  documentation: "bg-blue-100 text-blue-900",
  pricing: "bg-emerald-100 text-emerald-900",
  download: "bg-violet-100 text-violet-900",
  support: "bg-amber-100 text-amber-900",
  informational: "bg-slate-100 text-slate-800",
};

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-slate-900 text-white shadow-sm"
          : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function HighlightCard({ title, detail }: { title: string; detail: string }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 text-left"
      >
        <span className="font-semibold text-slate-900">{title}</span>
        <span className="text-xs text-slate-400">{open ? "Hide" : "Show"}</span>
      </button>
      {open && <p className="mt-2 text-sm leading-relaxed text-slate-600">{detail}</p>}
    </div>
  );
}

function ComparisonPanel({ items }: { items: Comparison[] }) {
  const [selected, setSelected] = useState<string[]>(() => items.slice(0, 2).map((i) => i.name));

  const visible = items.filter((item) => selected.includes(item.name));

  function toggle(name: string) {
    setSelected((current) => {
      if (current.includes(name)) {
        return current.length > 1 ? current.filter((n) => n !== name) : current;
      }
      return [...current, name];
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active = selected.includes(item.name);
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => toggle(item.name)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      <div className={`grid gap-4 ${visible.length > 1 ? "md:grid-cols-2" : "grid-cols-1"}`}>
        {visible.map((item) => (
          <div key={item.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="text-lg font-semibold text-slate-900">{item.name}</h4>
            <p className="mt-1 text-sm text-slate-500">{item.tagline}</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Pros</p>
                <ul className="mt-2 space-y-1 text-sm text-slate-600">
                  {item.pros.map((pro) => (
                    <li key={pro} className="flex gap-2">
                      <span className="text-emerald-500">+</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Cons</p>
                <ul className="mt-2 space-y-1 text-sm text-slate-600">
                  {item.cons.map((con) => (
                    <li key={con} className="flex gap-2">
                      <span className="text-rose-500">−</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <span className="font-medium">Best for:</span> {item.bestFor}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlansPanel({ plans }: { plans: Plan[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h4 className="text-lg font-semibold text-slate-900">{plan.name}</h4>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{plan.description}</p>
          <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
            {plan.pricingNote}
          </div>
          {plan.url && (
            <a
              href={plan.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              View official pricing →
            </a>
          )}
        </div>
      ))}
    </div>
  );
}

function LinksPanel({ links }: { links: TrustedLink[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {links.map((link) => (
        <a
          key={`${link.url}-${link.title}`}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
        >
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${LINK_KIND_STYLES[link.kind]}`}
          >
            {LINK_KIND_LABELS[link.kind]}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-slate-900 group-hover:text-indigo-700">{link.title}</p>
            <p className="mt-1 truncate text-xs text-slate-400">{link.url}</p>
          </div>
        </a>
      ))}
    </div>
  );
}

function SourcesList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;

  return (
    <div className="mt-6 border-t border-slate-200 pt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Research sources</p>
      <ul className="mt-3 space-y-2">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AssistantResponse({
  data,
  sources,
}: {
  data: ResearchResponse;
  sources: Source[];
}) {
  const tabs = useMemo(() => {
    const list: { id: Tab; label: string }[] = [{ id: "overview", label: "Overview" }];
    if (data.comparisons?.length) list.push({ id: "compare", label: "Compare" });
    if (data.plans?.length) list.push({ id: "plans", label: "Plans" });
    if (data.trustedLinks.length) list.push({ id: "links", label: "Trusted links" });
    return list;
  }, [data]);

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : "overview";

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/80 sm:p-5">
      <div className="prose prose-slate max-w-none text-[15px] leading-relaxed">
        <ReactMarkdown>{data.summary}</ReactMarkdown>
      </div>

      {tabs.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <TabButton
              key={tab.id}
              active={currentTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </TabButton>
          ))}
        </div>
      )}

      <div className="mt-5">
        {currentTab === "overview" && data.highlights.length > 0 && (
          <div className="grid gap-3">
            {data.highlights.map((item) => (
              <HighlightCard key={item.title} title={item.title} detail={item.detail} />
            ))}
          </div>
        )}

        {currentTab === "compare" && data.comparisons && data.comparisons.length > 0 && (
          <ComparisonPanel items={data.comparisons} />
        )}

        {currentTab === "plans" && data.plans && data.plans.length > 0 && (
          <PlansPanel plans={data.plans} />
        )}

        {currentTab === "links" && data.trustedLinks.length > 0 && (
          <LinksPanel links={data.trustedLinks} />
        )}
      </div>

      <SourcesList sources={sources} />
    </div>
  );
}
