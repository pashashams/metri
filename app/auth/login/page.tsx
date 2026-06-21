"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { OtpLoginFlow } from "@/components/auth/OtpLoginFlow";

/** Only allow same-origin internal paths as the post-login destination. */
function safeNext(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/app/home";
}

/** Secondary email + password login (preserved alongside the primary OTP flow). */
function PasswordForm({ next, onBack }: { next: string; onBack: () => void }) {
  const router = useRouter();
  const [usr, setUsr] = useState("");
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!usr.trim() || !pwd) {
      setError("نام کاربری و رمز عبور را وارد کنید.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ usr, pwd }),
      });
      const env = await res.json();
      if (env?.ok) {
        router.push(next);
        router.refresh();
      } else {
        setError(env?.error?.message ?? "ورود ناموفق بود.");
      }
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">ورود با ایمیل و رمز عبور</h1>
      <p className="mt-2 text-[14px] text-muted">با حساب ایمیل و رمز عبور خود وارد شوید.</p>

      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div>
          <label htmlFor="login-usr" className="label">ایمیل یا نام کاربری</label>
          <div className="relative">
            <Mail className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input
              id="login-usr"
              name="username"
              className="input pr-10"
              placeholder="ایمیل خود را وارد کنید"
              value={usr}
              onChange={(e) => setUsr(e.target.value)}
              autoComplete="username"
              required
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-pwd" className="label">رمز عبور</label>
            <Link href="#" className="text-[12.5px] text-muted hover:text-foreground">فراموشی رمز عبور؟</Link>
          </div>
          <div className="relative">
            <Lock className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input
              id="login-pwd"
              name="password"
              type="password"
              className="input pr-10"
              placeholder="••••••••"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              autoComplete="current-password"
              required
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>
        </div>

        {error && (
          <p
            id="login-error"
            role="alert"
            className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/[0.04] px-3.5 py-2.5 text-[13px] text-danger"
          >
            {error}
          </p>
        )}

        <Button size="lg" className="w-full" disabled={busy}>
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال ورود…</> : "ورود"}
        </Button>

        <Button type="button" variant="ghost" size="md" className="w-full" onClick={onBack}>
          بازگشت به ورود با کد یک‌بار مصرف
        </Button>
      </form>
    </div>
  );
}

function LoginInner() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"otp" | "password">("otp");

  return (
    <div>
      {mode === "otp" ? (
        <>
          <OtpLoginFlow next={next} purpose="Login" />

          <div className="relative py-5 text-center">
            <span className="relative z-10 bg-background px-3 text-[12px] text-muted-foreground">یا</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
          </div>

          <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => setMode("password")}>
            ورود با ایمیل و رمز عبور
          </Button>

          <p className="mt-8 text-center text-[13.5px] text-muted">
            حساب کاربری ندارید؟{" "}
            <Link href="/auth/register" className="font-semibold text-foreground hover:underline">با شماره موبایل ثبت‌نام کنید</Link>
          </p>
        </>
      ) : (
        <PasswordForm next={next} onBack={() => setMode("otp")} />
      )}
    </div>
  );
}

export default function LoginPage() {
  // LoginInner reads ?next= via useSearchParams → must sit under Suspense.
  return (
    <Suspense fallback={<div className="min-h-[320px]" />}>
      <LoginInner />
    </Suspense>
  );
}
