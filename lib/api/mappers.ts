/* ---------------------------------------------------------------------------
 * Map backend API payloads into the EXACT existing frontend shapes (from
 * lib/data.ts) so the current components/design render unchanged. Visual-only
 * fields the backend doesn't track (cover photo, gallery, investor count) get
 * safe, design-consistent fallbacks.
 * ------------------------------------------------------------------------- */

import { IMAGES, type Project, type ProjectStatus, type Holding } from "@/lib/data";
import type {
  ApiProject,
  ApiProjectCard,
  ActiveInvestment,
  WalletTransaction,
} from "./types";

const FALLBACK_IMAGES = [
  IMAGES.buildingA, IMAGES.buildingB, IMAGES.buildingC, IMAGES.buildingD,
  IMAGES.buildingE, IMAGES.buildingF, IMAGES.buildingG, IMAGES.buildingH,
  IMAGES.tower,
];

/** Deterministic image pick from a key so a project always shows the same photo. */
function fallbackImage(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}

const PROJECT_TYPE_FA: Record<string, string> = {
  Residential: "مسکونی",
  Commercial: "تجاری",
  "Mixed Use": "اداری-مسکونی",
  Land: "زمین",
  Renovation: "بازسازی",
};

const STATUS_FA: Record<string, ProjectStatus> = {
  "Open for Investment": "open",
  Funded: "funding",
  Active: "funding",
  Completed: "completed",
  "Under Review": "new",
  Draft: "new",
  Archived: "completed",
};

export function mapProjectType(value: string | null | undefined): string {
  if (!value) return "مسکونی";
  return PROJECT_TYPE_FA[value] ?? value;
}

/** Backend risk level ("Low"/"Medium"/"High") -> frontend token. */
export function mapRiskLevel(value: string | null | undefined): "low" | "medium" | "high" {
  switch ((value ?? "").toLowerCase()) {
    case "low":
      return "low";
    case "high":
      return "high";
    default:
      return "medium";
  }
}

export function mapProjectStatus(value: string | null | undefined): ProjectStatus {
  if (!value) return "funding";
  return STATUS_FA[value] ?? "funding";
}

/** Backend project card -> frontend Project (enough fields for ProjectCard). */
export function mapProjectCard(p: ApiProjectCard): Project {
  return {
    id: p.slug || p.name,
    title: p.projectName,
    location: [p.neighborhood, p.city].filter(Boolean).join("، "),
    city: p.city,
    district: p.neighborhood,
    type: mapProjectType(p.projectType),
    image: p.coverImage || fallbackImage(p.slug || p.name),
    gallery: p.coverImage ? [p.coverImage] : [fallbackImage(p.slug || p.name)],
    pricePerMeter: p.pricePerMeter,
    expectedReturn: p.expectedAnnualReturnPercent,
    funding: p.fundingProgressPercent,
    construction: 0,
    minInvest: p.minimumInvestmentAmount,
    completion: "—",
    investors: 0,
    status: mapProjectStatus(p.projectStatus),
    totalMeters: 0,
    description: "",
    badge: p.isFeatured ? "منتخب" : undefined,
    riskLevel: mapRiskLevel(p.riskLevel),
  };
}

/** Full backend project -> frontend Project (detail page). */
export function mapProject(p: ApiProject): Project {
  const key = p.slug || p.name;
  const gallery = (p.gallery && p.gallery.length ? p.gallery : null) ||
    (p.coverImage ? [p.coverImage] : [fallbackImage(key), fallbackImage(key + "b"), fallbackImage(key + "c")]);
  return {
    id: p.slug || p.name,
    title: p.projectName,
    location: p.locationTitle || [p.neighborhood, p.city].filter(Boolean).join("، "),
    city: p.city,
    district: p.neighborhood,
    type: mapProjectType(p.projectType),
    image: p.coverImage || fallbackImage(key),
    gallery,
    pricePerMeter: p.pricePerMeter,
    expectedReturn: p.expectedAnnualReturnPercent,
    funding: p.fundingProgressPercent,
    construction: p.constructionProgressPercent,
    minInvest: p.minimumInvestmentAmount,
    completion: p.estimatedCompletionDate || "—",
    investors: 0,
    status: mapProjectStatus(p.projectStatus),
    totalMeters: p.investableAreaM2 || p.totalAreaM2 || 0,
    description: p.description || "",
    badge: p.isFeatured ? "منتخب" : undefined,
    riskLevel: mapRiskLevel(p.riskLevel),
    developerName: p.developerName || undefined,
    fundingTargetAmount: p.fundingTargetAmount || undefined,
    fundedAmount: p.fundedAmount || undefined,
    startDate: p.startDate || undefined,
  };
}

/** Backend Ownership Lot (active investment) -> frontend Holding. */
export function mapHolding(lot: ActiveInvestment): Holding {
  return {
    projectId: lot.project,
    title: lot.projectName,
    city: "",
    pricePerMeter: lot.acquisitionPricePerMeter,
    meters: lot.ownedMeters,
    value: lot.totalAcquisitionAmount,
    totalReturn: 0,
    progress: 0,
    status: lot.status === "Sold" || lot.status === "Exited" ? "completed" : "active",
    image: fallbackImage(lot.project),
  };
}

const TX_TYPE: Record<string, "deposit" | "withdraw" | "invest" | "rent"> = {
  Topup: "deposit",
  Withdrawal: "withdraw",
  Investment: "invest",
  "Secondary Market": "invest",
  "Rent Distribution": "rent",
  Refund: "deposit",
  "Manual Adjustment": "deposit",
};

/** Backend Wallet Ledger entry -> frontend Transaction. */
export function mapTransaction(t: WalletTransaction) {
  return {
    id: t.name,
    title: t.description || `${t.entryType === "Credit" ? "واریز" : "برداشت"} - ${t.sourceType}`,
    date: t.postingDate || "",
    amount: t.balanceEffect,
    type: TX_TYPE[t.sourceType] ?? (t.entryType === "Credit" ? "deposit" : "withdraw"),
    status: "موفق" as const,
  };
}
