"use client";

import { Bookmark, Check, Cpu, ExternalLink, X } from "lucide-react";
import type { ComplianceStatus, ProductInfo } from "@/lib/product-info";

type RightSidebarProps = {
  productInfo: ProductInfo;
  onSaveToReport: () => void;
};

function ComplianceIndicator({ status }: { status: ComplianceStatus }) {
  if (status === "supported") {
    return <Check className="h-4 w-4 font-bold text-green-500" />;
  }
  if (status === "partial") {
    return (
      <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-400">
        Partial
      </span>
    );
  }
  return <X className="h-4 w-4 text-slate-300" />;
}

export function RightSidebar({ productInfo, onSaveToReport }: RightSidebarProps) {
  return (
    <aside
      className="flex h-full w-[290px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-900 max-md:hidden"
      id="right-sidebar"
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        CONTEXTUAL INTELLIGENCE
      </p>

      <div className="rounded-[14px] border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-3 flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 shadow-2xs dark:border-slate-600 dark:bg-slate-700">
            <Cpu className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-extrabold leading-tight tracking-tight text-slate-900 dark:text-slate-100">
              {productInfo.productName}
            </h3>
            <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
              by {productInfo.vendorName}
            </p>
            <div className="pt-1">
              <span className="inline-block rounded border border-indigo-100/50 bg-indigo-50 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wider text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                {productInfo.categoryBadge}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-700">
          <Row label="Category" value={productInfo.category} />
          <Row label="Deployment" value={productInfo.deployment} />
          <Row label="Business Size" value={productInfo.businessSize} />
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-700">
            <span className="shrink-0 font-medium text-slate-400">Website</span>
            <a
              href={productInfo.website}
              target="_blank"
              rel="noreferrer"
              className="flex shrink-0 items-center gap-1 font-bold text-indigo-600 transition-all hover:text-indigo-800 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Visit Site
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="rounded-[14px] border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
          Quick Facts
        </h4>

        <div className="space-y-2.5 text-xs">
          <Row label="Pricing Model" value={productInfo.pricingModel} />
          <Row label="Starting Price" value={productInfo.startingPrice} />
          <Row label="Free Trial" value={productInfo.freeTrial} />
          <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-700">
            <span className="font-medium text-slate-400">BYOL Support</span>
            {productInfo.byolSupport ? (
              <Check className="h-4 w-4 font-bold text-green-500" />
            ) : (
              <X className="h-4 w-4 font-bold text-red-500" />
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-400">Enterprise Plan</span>
            {productInfo.enterprisePlan ? (
              <Check className="h-4 w-4 font-bold text-green-500" />
            ) : (
              <X className="h-4 w-4 font-bold text-red-500" />
            )}
          </div>
          <div className="flex items-start justify-between gap-2 pt-0.5">
            <span className="mt-0.5 shrink-0 font-medium text-slate-400">Marketplace</span>
            <span className="min-w-0 text-right font-semibold leading-tight text-slate-800 dark:text-slate-200">
              {productInfo.marketplace}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-[14px] border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-800">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
          Trust & Compliance
        </h4>

        <div className="space-y-2.5 text-xs">
          {(
            [
              ["ISO 27001", productInfo.compliance.iso27001],
              ["SOC 2 Type II", productInfo.compliance.soc2type2],
              ["GDPR", productInfo.compliance.gdpr],
              ["HIPAA", productInfo.compliance.hipaa],
              ["FedRAMP", productInfo.compliance.fedramp],
            ] as const
          ).map(([label, status]) => (
            <div key={label} className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-500 dark:text-slate-400">{label}</span>
              <ComplianceIndicator status={status} />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onSaveToReport}
        className="flex w-full shrink-0 items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 active:scale-[0.98] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        <Bookmark className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        Save to Report
      </button>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="shrink-0 font-medium text-slate-400">{label}</span>
      <span className="min-w-0 text-right font-semibold text-slate-800 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}
