"use client";

import { frappeGet, frappePost } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { MarketOrder, MarketOverview, MarketTrade } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useMarketOverview(project?: string) {
  return useApiData<MarketOverview>(
    () => frappeGet<MarketOverview>(ENDPOINTS.secondaryMarket.overview, project ? { project } : {}),
    [project ?? ""],
  );
}

export function useMarketOrders(params: Record<string, unknown> = {}) {
  const key = JSON.stringify(params);
  return useApiData<{ items: MarketOrder[] }>(
    () => frappeGet<{ items: MarketOrder[] }>(ENDPOINTS.secondaryMarket.listOrders, params),
    [key],
  );
}

export function useMyTrades() {
  return useApiData<{ items: MarketTrade[] }>(
    () => frappeGet<{ items: MarketTrade[] }>(ENDPOINTS.secondaryMarket.myTrades),
    [],
  );
}

export function createMarketOrder(input: {
  project: string;
  orderType: "Buy" | "Sell";
  meters: number;
  limitPricePerMeter: number;
  ownershipLot?: string;
  idempotencyKey?: string;
}) {
  return frappePost<{ order: MarketOrder }>(ENDPOINTS.secondaryMarket.createOrder, {
    project: input.project,
    order_type: input.orderType,
    meters: input.meters,
    limit_price_per_meter: input.limitPricePerMeter,
    ownership_lot: input.ownershipLot,
    idempotency_key: input.idempotencyKey,
  });
}

export function cancelMarketOrder(order: string) {
  return frappePost<{ order: MarketOrder }>(ENDPOINTS.secondaryMarket.cancelOrder, { order });
}
