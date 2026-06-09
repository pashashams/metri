"""Service layer for «ملک متری».

Business rules and all financial state changes live here — never in DocType
controllers' UI logic and never driven directly from the frontend. Whitelisted
API functions (see ``melkmetri_core.api``) stay thin and delegate to services.

Planned modules (added in the DocTypes + ledger phase):
    project_service, investment_service, wallet_service, ownership_service,
    payment_service, dashboard_service, report_service, document_service,
    secondary_market_service.

Invariants enforced by this layer:
    * Wallet balance is DERIVED from the immutable Wallet Ledger.
    * Ownership is DERIVED from the immutable Ownership Ledger.
    * Money is handled with Decimal precision (Frappe Currency), never float.
    * Investment payment and gateway callbacks are idempotent.
"""
