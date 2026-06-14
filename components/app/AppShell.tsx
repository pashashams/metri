"use client";

import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { AppBottomNav } from "./AppBottomNav";

/**
 * Mobile-first shell for the customer web app (/app/*). A bottom tab bar on
 * phones, a compact sidebar on desktop, and a slim header — no public website
 * header/footer. The soft canvas + white cards give it an app (not dashboard)
 * feel. RTL is inherited from the root <html dir="rtl">.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-soft">
      <AppSidebar />

      <div className="lg:pr-[248px]">
        <AppHeader />
        <main className="mx-auto w-full max-w-[1080px] px-4 pb-24 pt-5 sm:px-6 lg:pb-12">
          {children}
        </main>
      </div>

      <AppBottomNav />
    </div>
  );
}
