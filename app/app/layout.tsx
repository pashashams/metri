import { DashboardShell } from "@/components/dashboard/DashboardShell";

// Canonical customer-facing web app namespace (/app/*). Private — never index.
// Child pages set their own title; this `robots` directive is inherited.
export const metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
