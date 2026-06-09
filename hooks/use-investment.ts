"use client";

import { frappePost } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { CreateOrderResult, InvestmentOrder, PaymentTransaction } from "@/lib/api/types";

export function createInvestmentOrder(project: string, requestedMeters: number, idempotencyKey?: string) {
  return frappePost<CreateOrderResult>(ENDPOINTS.investment.createOrder, {
    project,
    requested_meters: requestedMeters,
    idempotency_key: idempotencyKey,
  });
}

export function createInvestmentPayment(investmentOrder: string, idempotencyKey?: string) {
  return frappePost<{ payment: PaymentTransaction; payableAmount: number; walletBalance: number }>(
    ENDPOINTS.investment.createPayment,
    { investment_order: investmentOrder, idempotency_key: idempotencyKey },
  );
}

export function confirmMockPayment(paymentTransaction: string, gatewayReference?: string) {
  return frappePost<{
    payment: PaymentTransaction;
    investmentOrder: InvestmentOrder;
    walletLedgerEntry: string | null;
    ownershipLot: string | null;
    ownershipLedgerEntry: string | null;
  }>(ENDPOINTS.investment.confirmMockPayment, {
    payment_transaction: paymentTransaction,
    gateway_reference: gatewayReference,
  });
}

export function cancelInvestmentOrder(order: string) {
  return frappePost<{ order: InvestmentOrder }>(ENDPOINTS.investment.cancelOrder, { order });
}
