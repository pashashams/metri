/* ---------------------------------------------------------------------------
 * TypeScript types for the API layer. Backend already returns camelCase, so
 * these mirror the backend serializers (see melkmetri_core/utils/formatters.py).
 * ------------------------------------------------------------------------- */

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  message?: string;
  error?: { code: string; message: string };
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

/* ----------------------------- Projects ---------------------------------- */

export interface ApiProjectCard {
  name: string;
  projectName: string;
  slug: string;
  city: string;
  neighborhood: string;
  projectType: string;
  projectStatus: string;
  pricePerMeter: number;
  minimumInvestmentAmount: number;
  expectedAnnualReturnPercent: number;
  fundingProgressPercent: number;
  coverImage: string | null;
  isFeatured: boolean;
  riskLevel: string;
}

export interface ApiProject extends ApiProjectCard {
  locationTitle: string | null;
  description: string | null;
  developerName: string | null;
  totalAreaM2: number;
  investableAreaM2: number;
  fundingTargetAmount: number;
  fundedAmount: number;
  constructionProgressPercent: number;
  startDate: string | null;
  estimatedCompletionDate: string | null;
  gallery: string[];
  isPublic: boolean;
}

export interface ApiDocument {
  name: string;
  title: string;
  type: string;
  project: string;
  visibility: string;
  file: string | null;
  uploadedAt: string | null;
  isVerified: boolean;
}

export interface ApiReport {
  name: string;
  reportTitle: string;
  reportType: string;
  reportPeriod: string | null;
  project: string;
  summary: string | null;
  file: string | null;
  publishedAt: string | null;
}

export interface HomepageData {
  featuredProjects: ApiProjectCard[];
  stats: {
    activeInvestorCount: number;
    publicProjectCount: number;
    totalFundedAmount: number;
    averageExpectedAnnualReturn: number;
  };
  valueProps: { title: string; description: string }[];
  homepageFeaturedProject: ApiProjectCard | null;
  faqPreview: { question: string; answer: string }[];
  marketSummary: MarketOverview;
}

export interface ProjectDetailData {
  project: ApiProject;
  documents: ApiDocument[];
  reports: ApiReport[];
  similarProjects: ApiProjectCard[];
}

/* ----------------------------- Dashboard --------------------------------- */

export interface DashboardSummary {
  user: { investorProfile: string; fullName: string; kycStatus: string };
  walletBalance: number;
  totalAssetValue: number;
  totalReturnPercent: number;
  monthlyIncome: number;
  ownedMeters: number;
  activeProjectCount: number;
}

export interface PortfolioPoint {
  date: string | null;
  value: number;
}

export interface AssetAllocationEntry {
  project: string;
  projectName: string;
  ownedMeters: number;
  acquisitionValue: number;
  percent: number;
}

export interface ActiveInvestment {
  name: string;
  project: string;
  projectName: string;
  ownedMeters: number;
  lockedMeters: number;
  availableMeters: number;
  acquisitionPricePerMeter: number;
  totalAcquisitionAmount: number;
  status: string;
  acquiredAt: string | null;
}

export interface RecentActivity {
  type: string;
  ref: string;
  title: string;
  amount?: number;
  meters?: number;
  date: string | null;
}

/* ------------------------------- Wallet ---------------------------------- */

export interface WalletSummary {
  balance: number;
  totalCredit: number;
  totalDebit: number;
  entryCount: number;
  recentTransactions: WalletTransaction[];
}

export interface WalletTransaction {
  name: string;
  entryType: "Credit" | "Debit";
  sourceType: string;
  amount: number;
  balanceEffect: number;
  description: string | null;
  postingDate: string | null;
}

export type WithdrawalStatus = "Pending" | "Confirmed" | "Failed" | "Cancelled" | "Refunded";

export interface WithdrawalRequest {
  name: string;
  amount: number;
  status: WithdrawalStatus;
  paymentMethod: string;
  requestedAt: string | null;
  /** Set only once finance settles (confirms) the request. */
  settledAt: string | null;
  cancelledAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
}

export interface WithdrawalResult {
  request: WithdrawalRequest;
  balance: number;
  pendingWithdrawalTotal: number;
  availableToWithdraw: number;
}

/**
 * Result of starting a wallet top-up. The wallet is NOT credited here — this
 * only creates a Pending payment intent. When `gatewayEnabled` is false (no PSP
 * configured yet) `paymentUrl` is null and the app shows a placeholder page.
 */
export interface TopupInitiation {
  paymentId: string;
  amount: number;
  status: string;
  gatewayEnabled: boolean;
  paymentUrl: string | null;
}

/* ----------------------------- Investment -------------------------------- */

export interface InvestmentOrder {
  name: string;
  project: string;
  projectName: string;
  orderStatus: string;
  requestedMeters: number;
  pricePerMeter: number;
  grossAmount: number;
  platformFee: number;
  payableAmount: number;
  createdAt: string | null;
  confirmedAt: string | null;
  cancelledAt: string | null;
}

export interface CreateOrderResult {
  order: InvestmentOrder;
  amountBreakdown: {
    pricePerMeter: number;
    grossAmount: number;
    platformFee: number;
    payableAmount: number;
  };
  projectSnapshot: {
    project: string;
    projectName: string;
    projectStatus: string;
    minimumInvestmentAmount: number;
  };
  availableMeters: number;
}

export interface PaymentTransaction {
  name: string;
  transactionType: string;
  investmentOrder: string | null;
  amount: number;
  status: string;
  paymentMethod: string;
  walletLedgerEntry: string | null;
  ownershipLot: string | null;
  ownershipLedgerEntry: string | null;
  confirmedAt: string | null;
}

/* -------------------------- Secondary Market ----------------------------- */

export interface MarketOverview {
  open_buy_orders: number;
  open_sell_orders: number;
  total_buy_meters: number;
  total_sell_meters: number;
}

export interface MarketOrder {
  name: string;
  project: string;
  projectName: string;
  orderType: "Buy" | "Sell";
  status: string;
  meters: number;
  remainingMeters: number;
  limitPricePerMeter: number;
  totalOrderAmount: number;
  ownershipLot: string | null;
  createdAt: string | null;
}

export interface MarketTrade {
  name: string;
  project: string;
  projectName: string;
  buyOrder: string;
  sellOrder: string;
  meters: number;
  pricePerMeter: number;
  totalAmount: number;
  status: string;
  executedAt: string | null;
}

/* ------------------------------ Profile ---------------------------------- */

export interface InvestorProfile {
  name: string;
  user: string;
  fullName: string;
  mobile: string | null;
  email: string | null;
  nationalId: string | null;
  birthDate: string | null;
  investorType: string;
  kycStatus: string;
  riskAcceptance: boolean;
  isActive: boolean;
  bankAccountNumber: string | null;
  iban: string | null;
}

export interface KycVerificationSummary {
  name: string;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
}

export interface KycStatusResult {
  kycStatus: string;
  /** Backend-authoritative normalized state ("verified" | "pending" | …). */
  state: import("./kyc").KycState;
  birthDate: string | null;
  latestVerification: KycVerificationSummary | null;
}

export interface AuthMe {
  isAuthenticated: boolean;
  user: string | null;
  fullName?: string | null;
  roles?: string[];
  investorProfile: string | null;
  kycStatus: string | null;
}
