"use client";

import { useEffect } from "react";
import { RotateCcw, Home } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";

/**
 * Route-level error boundary. Catches render/data errors in any page and shows
 * a branded recovery screen. The raw error is never displayed to the user; a
 * digest is logged for server-side correlation only.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface to the platform's error reporting (server logs / console only).
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <h1 className="text-2xl font-extrabold text-foreground">خطایی رخ داد</h1>
      <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
        در پردازش درخواست شما مشکلی پیش آمد. لطفاً دوباره تلاش کنید؛ اگر مشکل ادامه داشت با پشتیبانی در تماس باشید.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" onClick={() => reset()}>
          <RotateCcw className="h-4 w-4" strokeWidth={1.8} /> تلاش مجدد
        </Button>
        <ButtonLink href="/" variant="outline" size="lg">
          <Home className="h-4 w-4" strokeWidth={1.8} /> بازگشت به خانه
        </ButtonLink>
      </div>
      {error.digest && (
        <p className="mt-6 text-[12px] text-muted-foreground tnum">کد پیگیری: {error.digest}</p>
      )}
    </main>
  );
}
