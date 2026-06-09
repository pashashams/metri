import { DashboardShell } from "@/components/dashboard/DashboardShell";

// Private investor area — never index. Child pages set their own title; this
// `robots` directive is inherited unless a page overrides it.
export const metadata = {
  robots: { index: false, follow: false },
};

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
