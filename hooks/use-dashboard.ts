"use client";

import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type {
  ActiveInvestment,
  AssetAllocationEntry,
  DashboardSummary,
  PortfolioPoint,
  RecentActivity,
} from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export interface DashboardData {
  summary: DashboardSummary;
  portfolioGrowth: { series: PortfolioPoint[]; estimated: boolean };
  allocation: { allocation: AssetAllocationEntry[]; totalValue: number };
  activeInvestments: { items: ActiveInvestment[] };
  activities: { items: RecentActivity[] };
}

export function useDashboard() {
  return useApiData<DashboardData>(async () => {
    const [summary, portfolioGrowth, allocation, activeInvestments, activities] = await Promise.all([
      frappeGet<DashboardSummary>(ENDPOINTS.dashboard.summary),
      frappeGet<{ series: PortfolioPoint[]; estimated: boolean }>(ENDPOINTS.dashboard.portfolioGrowth),
      frappeGet<{ allocation: AssetAllocationEntry[]; totalValue: number }>(ENDPOINTS.dashboard.assetAllocation),
      frappeGet<{ items: ActiveInvestment[] }>(ENDPOINTS.dashboard.activeInvestments),
      frappeGet<{ items: RecentActivity[] }>(ENDPOINTS.dashboard.recentActivities),
    ]);
    return { summary, portfolioGrowth, allocation, activeInvestments, activities };
  }, []);
}
