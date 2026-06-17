/* ---------------------------------------------------------------------------
 * Central registry of Frappe whitelisted method paths. Never hardcode these
 * dotted strings inside components — import from here.
 * ------------------------------------------------------------------------- */

export const ENDPOINTS = {
  public: {
    homepage: "melkmetri_core.api.public.get_homepage_data",
    listProjects: "melkmetri_core.api.public.list_public_projects",
    projectDetail: "melkmetri_core.api.public.get_public_project_detail",
  },
  projects: {
    list: "melkmetri_core.api.projects.list_projects",
    detail: "melkmetri_core.api.projects.get_project_detail",
  },
  dashboard: {
    summary: "melkmetri_core.api.dashboard.get_dashboard_summary",
    portfolioGrowth: "melkmetri_core.api.dashboard.get_portfolio_growth",
    assetAllocation: "melkmetri_core.api.dashboard.get_asset_allocation",
    activeInvestments: "melkmetri_core.api.dashboard.get_active_investments",
    recentActivities: "melkmetri_core.api.dashboard.get_recent_activities",
  },
  investment: {
    createOrder: "melkmetri_core.api.investment.create_investment_order",
    getOrder: "melkmetri_core.api.investment.get_investment_order",
    cancelOrder: "melkmetri_core.api.investment.cancel_investment_order",
    createPayment: "melkmetri_core.api.investment.create_investment_payment",
    confirmMockPayment: "melkmetri_core.api.investment.confirm_mock_payment",
  },
  wallet: {
    summary: "melkmetri_core.api.wallet.get_wallet_summary",
    transactions: "melkmetri_core.api.wallet.get_wallet_transactions",
    // Begins a gateway-backed top-up. NEVER credits the wallet directly — credit
    // happens only after backend-verified payment. (create_mock_topup is a
    // backend seed/test-only method and is intentionally not exposed here.)
    initiateTopup: "melkmetri_core.api.wallet.initiate_topup",
    requestWithdrawal: "melkmetri_core.api.wallet.request_withdrawal",
    listWithdrawals: "melkmetri_core.api.wallet.list_withdrawals",
  },
  documents: {
    listUser: "melkmetri_core.api.documents.list_user_documents",
    listProject: "melkmetri_core.api.documents.list_project_documents",
  },
  reports: {
    listUser: "melkmetri_core.api.reports.list_user_reports",
    listProject: "melkmetri_core.api.reports.list_project_reports",
  },
  secondaryMarket: {
    overview: "melkmetri_core.api.secondary_market.get_market_overview",
    listOrders: "melkmetri_core.api.secondary_market.list_market_orders",
    createOrder: "melkmetri_core.api.secondary_market.create_market_order",
    cancelOrder: "melkmetri_core.api.secondary_market.cancel_market_order",
    executeTrade: "melkmetri_core.api.secondary_market.execute_trade",
    myTrades: "melkmetri_core.api.secondary_market.list_my_trades",
  },
  profile: {
    get: "melkmetri_core.api.profile.get_current_profile",
    update: "melkmetri_core.api.profile.update_current_profile",
    kycStatus: "melkmetri_core.api.profile.get_kyc_status",
  },
  auth: {
    me: "melkmetri_core.api.auth.me",
  },
} as const;
