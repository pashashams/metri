"use client";

import { frappeGet, frappePost } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type {
  Paginated,
  WalletSummary,
  WalletTransaction,
  WithdrawalRequest,
  WithdrawalResult,
} from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useWalletSummary() {
  return useApiData<WalletSummary>(() => frappeGet<WalletSummary>(ENDPOINTS.wallet.summary), []);
}

export function useWalletTransactions(params: Record<string, unknown> = {}) {
  const key = JSON.stringify(params);
  return useApiData<Paginated<WalletTransaction>>(
    () => frappeGet<Paginated<WalletTransaction>>(ENDPOINTS.wallet.transactions, params),
    [key],
  );
}

/** DEV mock top-up. Pass an idempotencyKey to make retries safe. */
export function createMockTopup(amount: number, idempotencyKey?: string) {
  return frappePost<{ balance: number; totalCredit: number; totalDebit: number; entryCount: number }>(
    ENDPOINTS.wallet.mockTopup,
    { amount, idempotency_key: idempotencyKey },
  );
}

/** The current investor's withdrawal requests (most recent first). */
export function useWithdrawals(params: Record<string, unknown> = {}) {
  const key = JSON.stringify(params);
  return useApiData<Paginated<WithdrawalRequest>>(
    () => frappeGet<Paginated<WithdrawalRequest>>(ENDPOINTS.wallet.listWithdrawals, params),
    [key],
  );
}

/** Submit a withdrawal request. Does not debit the wallet — finance settles it. */
export function requestWithdrawal(amount: number, idempotencyKey?: string) {
  return frappePost<WithdrawalResult>(ENDPOINTS.wallet.requestWithdrawal, {
    amount,
    idempotency_key: idempotencyKey,
  });
}
