"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { AppViewport } from "./AppViewport";
import { AppHeader } from "./AppHeader";
import { AppBottomNav } from "./AppBottomNav";

/**
 * Mobile-first shell for the customer web app (/app/*). Always a phone-sized
 * viewport (centered on desktop), bottom tab bar at every size, no desktop
 * sidebar, no public header/footer.
 *
 * Auth gate: /app/* requires a signed-in investor. While auth.me resolves we
 * show a splash; an unauthenticated visitor is sent to /auth/login?next=<path>
 * and returns here after login. A network error (auth.me unreachable) falls
 * through to the children so their own error states show — no redirect loop.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { data: auth, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const resolved = !loading && auth !== null; // got a definitive auth.me answer
  const authed = Boolean(auth?.isAuthenticated);

  useEffect(() => {
    if (resolved && !authed) {
      // /app is just an alias for /app/home — send the user to the real screen.
      const dest = pathname === "/app" ? "/app/home" : pathname;
      router.replace(`/auth/login?next=${encodeURIComponent(dest)}`);
    }
  }, [resolved, authed, pathname, router]);

  // Checking auth, or redirecting an unauthenticated visitor.
  if (loading || (resolved && !authed)) {
    return (
      <AppViewport>
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted" strokeWidth={1.8} />
        </div>
      </AppViewport>
    );
  }

  return (
    <AppViewport>
      <AppHeader />
      <main className="flex-1 overflow-x-clip px-4 pb-10 pt-4">{children}</main>
      <AppBottomNav />
    </AppViewport>
  );
}
