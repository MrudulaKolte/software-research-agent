import type { ResearchResponse } from "@/lib/research";

export type ComplianceStatus = "supported" | "not_supported" | "partial";

export interface ProductInfo {
  productName: string;
  vendorName: string;
  categoryBadge: string;
  category: string;
  deployment: string;
  businessSize: string;
  website: string;
  pricingModel: string;
  startingPrice: string;
  freeTrial: string;
  byolSupport: boolean;
  enterprisePlan: boolean;
  marketplace: string;
  compliance: {
    iso27001: ComplianceStatus;
    soc2type2: ComplianceStatus;
    gdpr: ComplianceStatus;
    hipaa: ComplianceStatus;
    fedramp: ComplianceStatus;
  };
}

export const curatingProducts: Record<string, ProductInfo> = {
  "Enterprise ERP Suite": {
    productName: "Enterprise ERP Suite",
    vendorName: "Microsoft",
    categoryBadge: "ERP & PLANNING",
    category: "Business Apps",
    deployment: "Cloud, SaaS",
    businessSize: "Mid-Large",
    website: "https://appsource.microsoft.com",
    pricingModel: "Per User / Month",
    startingPrice: "$6.00 / user",
    freeTrial: "30 Days",
    byolSupport: false,
    enterprisePlan: true,
    marketplace: "Azure, AWS, Google Cloud",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "partial",
      fedramp: "supported",
    },
  },
  "Microsoft 365 Licensing": {
    productName: "Microsoft 365 Enterprise",
    vendorName: "Microsoft",
    categoryBadge: "OFFICE & COLLABORATION",
    category: "SaaS Productivity",
    deployment: "Cloud, Hybrid",
    businessSize: "All Sizes",
    website: "https://www.microsoft.com/microsoft-365",
    pricingModel: "Per User / Month",
    startingPrice: "$12.50 / user",
    freeTrial: "30 Days",
    byolSupport: true,
    enterprisePlan: true,
    marketplace: "AppSource, Direct",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "supported",
      fedramp: "supported",
    },
  },
  "Oracle Database": {
    productName: "Oracle Database Enterprise",
    vendorName: "Oracle",
    categoryBadge: "DATABASE & INFRASTRUCTURE",
    category: "Relational Database",
    deployment: "On-Premise, Cloud",
    businessSize: "Enterprise",
    website: "https://www.oracle.com/database",
    pricingModel: "Per Core / Licensing",
    startingPrice: "Contact Sales",
    freeTrial: "30 Days",
    byolSupport: true,
    enterprisePlan: true,
    marketplace: "Oracle Cloud, Azure",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "supported",
      fedramp: "partial",
    },
  },
  PeopleSoft: {
    productName: "Oracle PeopleSoft",
    vendorName: "Oracle",
    categoryBadge: "ERP & HRMS",
    category: "Enterprise Applications",
    deployment: "On-Premise, Hosted",
    businessSize: "Large Enterprise",
    website: "https://www.oracle.com/peoplesoft",
    pricingModel: "Enterprise Perpetual License",
    startingPrice: "Contact Sales",
    freeTrial: "No Free Trial",
    byolSupport: true,
    enterprisePlan: true,
    marketplace: "Direct, Oracle Cloud",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "supported",
      fedramp: "partial",
    },
  },
  ServiceNow: {
    productName: "ServiceNow Now Platform",
    vendorName: "ServiceNow",
    categoryBadge: "ITSM & WORKFLOW",
    category: "IT Service Management",
    deployment: "Cloud, SaaS",
    businessSize: "Large Enterprise",
    website: "https://www.servicenow.com",
    pricingModel: "Annual Subscription",
    startingPrice: "Contact Sales",
    freeTrial: "Custom Demo",
    byolSupport: true,
    enterprisePlan: true,
    marketplace: "ServiceNow Store",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "supported",
      fedramp: "supported",
    },
  },
  "Salesforce CRM": {
    productName: "Salesforce Sales Cloud",
    vendorName: "Salesforce",
    categoryBadge: "CRM & SALES",
    category: "Customer Relationship",
    deployment: "Cloud, SaaS",
    businessSize: "Mid-Large",
    website: "https://www.salesforce.com",
    pricingModel: "Per User / Month",
    startingPrice: "$25.00 / user",
    freeTrial: "30 Days",
    byolSupport: false,
    enterprisePlan: true,
    marketplace: "AppExchange",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "supported",
      fedramp: "supported",
    },
  },
  "HubSpot CRM": {
    productName: "HubSpot CRM Suite",
    vendorName: "HubSpot",
    categoryBadge: "CRM & MARKETING",
    category: "Marketing & Sales",
    deployment: "Cloud, SaaS",
    businessSize: "SMB & Enterprise",
    website: "https://www.hubspot.com",
    pricingModel: "Seat / Month",
    startingPrice: "$15.00 / seat",
    freeTrial: "Free Plan Available",
    byolSupport: false,
    enterprisePlan: true,
    marketplace: "HubSpot Marketplace",
    compliance: {
      iso27001: "supported",
      soc2type2: "supported",
      gdpr: "supported",
      hipaa: "partial",
      fedramp: "not_supported",
    },
  },
};

export const defaultProductInfo: ProductInfo =
  curatingProducts["Enterprise ERP Suite"];

export function matchProductFromQuery(query: string): ProductInfo | null {
  const lowercaseQuery = query.toLowerCase();

  if (lowercaseQuery.includes("peoplesoft")) {
    return curatingProducts.PeopleSoft;
  }
  if (lowercaseQuery.includes("servicenow")) {
    return curatingProducts.ServiceNow;
  }
  if (lowercaseQuery.includes("salesforce")) {
    return curatingProducts["Salesforce CRM"];
  }
  if (lowercaseQuery.includes("hubspot")) {
    return curatingProducts["HubSpot CRM"];
  }

  for (const key of Object.keys(curatingProducts)) {
    if (
      lowercaseQuery.includes(key.toLowerCase()) ||
      key.toLowerCase().includes(lowercaseQuery)
    ) {
      return curatingProducts[key];
    }
  }

  return null;
}

export function researchToProductInfo(
  research: ResearchResponse,
  userQuery?: string
): ProductInfo {
  if (userQuery) {
    const matched = matchProductFromQuery(userQuery);
    if (matched) return matched;
  }

  const info: ProductInfo = {
    ...defaultProductInfo,
    productName: "Research Result",
    vendorName: "Multiple Vendors",
    categoryBadge: "SOFTWARE INTELLIGENCE",
  };

  if (research.comparisons?.length) {
    const first = research.comparisons[0];
    info.productName = first.name;
    info.category = first.tagline;
    info.categoryBadge = "COMPARISON";
  }

  for (const highlight of research.highlights) {
    const title = highlight.title.toLowerCase();
    if (/pric/i.test(title)) {
      info.pricingModel = highlight.title;
      info.startingPrice = highlight.detail.slice(0, 80);
    }
    if (/deploy/i.test(title)) {
      info.deployment = highlight.detail.slice(0, 80);
    }
    if (/categor/i.test(title)) {
      info.category = highlight.detail.slice(0, 80);
    }
  }

  const official = research.trustedLinks.find((link) => link.kind === "official");
  if (official) {
    info.website = official.url;
    try {
      info.vendorName = new URL(official.url).hostname.replace(/^www\./, "");
    } catch {
      // keep default vendor
    }
  }

  if (research.plans?.length) {
    info.pricingModel = "Subscription Plans";
    info.startingPrice = research.plans[0].pricingNote.slice(0, 80);
  }

  return info;
}
